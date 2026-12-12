import test from "node:test";
import assert from "node:assert/strict";
import { LatestRequest } from "../src/components/latest-request.ts";

function deferred<T>() { let resolve!: (value: T) => void; let reject!: (reason: unknown) => void; const promise = new Promise<T>((yes, no) => { resolve = yes; reject = no; }); return { promise, resolve, reject }; }

test("slow old reads cannot overwrite a newer personal or admin view", async () => {
  const gate = new LatestRequest(), first = deferred<string>(), second = deferred<string>();
  const displayed: string[] = [];
  let previousSignal: AbortSignal | undefined;
  const oldRead = gate.run(signal => { previousSignal = signal; return first.promise; }, value => displayed.push(value));
  const newRead = gate.run(() => second.promise, value => displayed.push(value));
  assert.equal(previousSignal?.aborted, true);
  second.resolve("newest"); assert.equal(await newRead, true);
  first.resolve("stale"); assert.equal(await oldRead, false);
  assert.deepEqual(displayed, ["newest"]);
});

test("old failures do not replace current success with a misleading error", async () => {
  const gate = new LatestRequest(), first = deferred<string>();
  const oldRead = gate.run(() => first.promise, () => assert.fail("stale"));
  await gate.run(async () => "current", value => assert.equal(value, "current"));
  first.reject(new Error("old request failed"));
  assert.equal(await oldRead, false);
  await assert.rejects(gate.run(async () => { throw new Error("current request failed"); }, () => undefined), /current request failed/);
});

test("unmount cancellation aborts work and suppresses late state commits", async () => {
  const gate = new LatestRequest(), pending = deferred<string>();
  let signal: AbortSignal | undefined;
  const read = gate.run(value => { signal = value; return pending.promise; }, () => assert.fail("unmounted"));
  gate.cancel(); assert.equal(signal?.aborted, true);
  pending.resolve("late"); assert.equal(await read, false);
});
