import assert from "node:assert/strict";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { ask, readRunsIn, readStream, save } from "../scripts/lab/ask.ts";
import { questionOf, taskOf } from "../scripts/lab/score.ts";

const meeting = taskOf("meeting"), KEY = "test-only-not-a-real-key";
const chunk = (delta: object, more: object = {}) => `data: ${JSON.stringify({ choices: [{ delta, ...more }] })}\n\n`;
const STREAM = chunk({ reasoning_content: "先想一想" }) + chunk({ content: "| 要做的事 |" }) + chunk({ content: "\n| 写稿 |" }, { finish_reason: "stop" }) + `data: ${JSON.stringify({ choices: [], usage: { total_tokens: 321 } })}\n\ndata: [DONE]\n\n`;
async function withServer(reply: (request: IncomingMessage, body: string, response: ServerResponse) => void, run: (base: string) => Promise<void>) {
  const server = createServer((request, response) => { let body = ""; request.on("data", part => { body += part; }); request.on("end", () => reply(request, body, response)); });
  await new Promise<void>(done => server.listen(0, "127.0.0.1", done));
  try { await run(`http://127.0.0.1:${(server.address() as AddressInfo).port}`); } finally { await new Promise(done => server.close(done)); }
}

test("流式返回只收正式回答，思考过程不算进答案", () => {
  assert.deepEqual(readStream(STREAM), { answer: "| 要做的事 |\n| 写稿 |", tokens: 321, finish: "stop" });
});
test("发出去的只有这道题，每家条件一样", async () => {
  await withServer((request, body, response) => {
    const sent = JSON.parse(body); assert.equal(request.url, "/chat/completions"); assert.equal(request.headers.authorization, `Bearer ${KEY}`);
    assert.deepEqual(sent.messages, [{ role: "user", content: questionOf(meeting) }]); assert.equal(sent.model, "m"); assert.equal(sent.enable_thinking, true);
    response.end(STREAM);
  }, async base => { assert.equal((await ask(meeting, "m", KEY, base)).tokens, 321); });
});
test("出错、没写完、免费额度用完都不算成绩，报错里没有密钥", async () => {
  const fail = async (status: number, text: string, want: RegExp) => withServer((_, __, response) => { response.statusCode = status; response.end(text); }, async base => {
    await assert.rejects(ask(meeting, "m", KEY, base), (error: Error) => { assert.match(error.message, want); assert.ok(!error.message.includes(KEY)); return true; });
  });
  await fail(403, JSON.stringify({ error: { code: "AllocationQuota.FreeTierOnly", message: KEY } }), /没有扣费/);
  await fail(401, JSON.stringify({ error: { code: "invalid_api_key", message: `bad ${KEY}` } }), /401（invalid_api_key）/);
  await fail(200, chunk({ content: "写到一半" }, { finish_reason: "length" }), /截断/);
  await fail(200, "data: [DONE]\n\n", /没给出回答/);
});
test("存下来的回答读得回来，坏文件跳过，文件里没有密钥", () => {
  const folder = mkdtempSync(join(tmpdir(), "raspberry-lab-"));
  try { const run = save(folder, meeting, "千问", "m", { answer: "| 写稿 |", tokens: 9, finish: "stop" }); writeFileSync(join(folder, "run-00000000-0000-4000-8000-000000000000.json"), "{");
    assert.deepEqual(readRunsIn(folder).map(item => [item.id, item.plan, item.answer]), [[run.id, "api", "| 写稿 |"]]); assert.ok(readdirSync(folder).every(name => !readFileSync(join(folder, name), "utf8").includes(KEY)));
  } finally { rmSync(folder, { recursive: true, force: true }); }
});
test("内部测试工具不进网站：src 里谁也不引用它，也没有让访客贴回答来测 AI 的入口", () => {
  const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(item => item.isDirectory() ? files(join(dir, item.name)) : /\.(tsx?|css)$/.test(item.name) ? [join(dir, item.name)] : []);
  for (const file of [...files("src"), ...files("content")]) assert.ok(!/scripts\/lab|["'`]\/(api\/)?(lab|blind)[/?"'`]/.test(readFileSync(file, "utf8")), file);
});
