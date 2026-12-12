import test from "node:test";
import assert from "node:assert/strict";
import { AccountApiError, accountApi, accountError } from "../src/components/account-api.ts";

test("account writes keep same-origin credentials and JSON contract", async t => {
  let options: RequestInit | undefined;
  t.mock.method(globalThis, "fetch", async (_path: string, init?: RequestInit) => { options = init; return Response.json({ data: { id: "private-trial" } }, { status: 201 }); });
  const record = await accountApi<{ id: string }>("/api/me/trials", { method: "POST", body: JSON.stringify({ methodId: "meeting-actions" }) });
  assert.equal(record.id, "private-trial");
  assert.equal(options?.credentials, "same-origin");
  assert.equal(new Headers(options?.headers).get("Content-Type"), "application/json");
});

test("validation failures retain useful field details instead of pretending success", async t => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ error: { code: "INVALID_INPUT", message: "请检查输入字段。", request_id: "request-test", details: [{ path: "scores.accuracy.value", message: "range" }, { path: "evidenceIds", message: "missing" }] } }, { status: 422 }));
  await assert.rejects(accountApi("/api/admin/manual-result", { method: "POST", body: "{}" }), failure => {
    assert.ok(failure instanceof AccountApiError);
    assert.equal(failure.status, 422);
    assert.equal(failure.requestId, "request-test");
    assert.match(accountError(failure), /维度评分、证据编号/);
    assert.match(accountError(failure), /输入仍保留/);
    return true;
  });
});

test("read-only and permission errors keep their distinct server codes", async t => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ error: { code: "READ_ONLY_PREVIEW", message: "此预览不含持久数据库，写入已关闭。" } }, { status: 503 }));
  await assert.rejects(accountApi("/api/me/trials", { method: "POST", body: "{}" }), failure => failure instanceof AccountApiError && failure.status === 503 && failure.code === "READ_ONLY_PREVIEW");
});

test("a non-contract successful response is an explicit error", async t => {
  t.mock.method(globalThis, "fetch", async () => new Response("<html>unavailable</html>", { status: 200 }));
  await assert.rejects(accountApi("/api/auth/session"), failure => failure instanceof AccountApiError && failure.code === "INVALID_RESPONSE");
});

test("network uncertainty is not reported as an unsaved or successful write", async t => {
  t.mock.method(globalThis, "fetch", async () => { throw new TypeError("network unavailable"); });
  await assert.rejects(accountApi("/api/me/trials", { method: "POST", body: "{}" }), failure => failure instanceof AccountApiError && failure.code === "NETWORK_ERROR" && /读取最新记录/.test(failure.message));
  assert.match(accountError(new SyntaxError("Unexpected token")), /JSON 格式不正确/);
});

test("stalled requests time out once without replaying a write", async t => {
  let calls = 0;
  t.mock.method(globalThis, "fetch", async (_path: string, options?: RequestInit) => {
    calls += 1;
    return new Promise<Response>((_resolve, reject) => options?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true }));
  });
  await assert.rejects(accountApi("/api/me/trials", { method: "POST", body: "{}", timeoutMs: 15 }), failure => failure instanceof AccountApiError && failure.code === "REQUEST_TIMEOUT" && /尚未确认/.test(failure.message));
  assert.equal(calls, 1);
});

test("caller cancellation propagates and is different from network failure", async t => {
  const caller = new AbortController();
  let received: AbortSignal | null | undefined;
  t.mock.method(globalThis, "fetch", async (_path: string, options?: RequestInit) => {
    received = options?.signal;
    return new Promise<Response>((_resolve, reject) => options?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true }));
  });
  const request = accountApi("/api/me/trials", { signal: caller.signal });
  caller.abort();
  await assert.rejects(request, failure => failure instanceof AccountApiError && failure.code === "REQUEST_ABORTED");
  assert.equal(received?.aborted, true);
});

test("an already cancelled read is never sent", async t => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ data: [] }));
  const caller = new AbortController(); caller.abort();
  await assert.rejects(accountApi("/api/me/trials", { signal: caller.signal }), failure => failure instanceof AccountApiError && failure.code === "REQUEST_ABORTED");
  assert.equal(fetch.mock.callCount(), 0);
});

test("timeout includes slow response bodies and keeps protocol errors distinct", async t => {
  t.mock.method(globalThis, "fetch", async (_path: string, options?: RequestInit) => ({ ok: true, status: 200, json: () => new Promise((_resolve, reject) => options?.signal?.addEventListener("abort", () => reject(new DOMException("Aborted", "AbortError")), { once: true })) }) as Response);
  await assert.rejects(accountApi("/api/me/trials", { timeoutMs: 15 }), failure => failure instanceof AccountApiError && failure.code === "REQUEST_TIMEOUT");
});
