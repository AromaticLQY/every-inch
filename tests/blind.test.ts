import test from 'node:test';
import assert from 'node:assert/strict';
import { ASKS } from '../content/blind.ts';
import { PICKS } from '../content/picks.ts';
import { bouts, hide, isSure, lengthNote, lengthOf, luck, matches, matchLine, need, plain, readTrials, type Trial } from '../src/lib/blind.ts';

const trial = (votes: Trial['votes'], lengths: Record<string, number> = {}): Trial => ({ id: 'x', at: '2026-12-15', question: '题', votes, lengths });
const name = (key: string) => ({ kimi: 'Kimi', qianwen: '千问' })[key] ?? key;

test('每两份都比一次，不重复，左右会打乱', () => {
  for (const count of [2, 3, 4]) { const keys = ['a', 'b', 'c', 'd'].slice(0, count), list = bouts(keys); assert.equal(list.length, count * (count - 1) / 2); assert.equal(new Set(list.map(item => [item.a, item.b].sort().join())).size, list.length); }
  assert.deepEqual(bouts(['a', 'b'], () => .1), [{ a: 'a', b: 'b' }]); assert.deepEqual(bouts(['a', 'b'], () => .9), [{ a: 'b', b: 'a' }]);
});
test('自报家门会遮住，出处和英文单词里的字母不误伤', () => {
  assert.equal(hide('我是 Kimi，由月之暗面训练。', ['Kimi', '千问']), '我是 某 AI，由某 AI训练。'); assert.equal(hide('我是通义千问，也叫 Qwen。', ['千问']), '我是某 AI，也叫 某 AI。');
  assert.equal(hide('出处：百度百科。一个汉字占两个字节。', ['文心一言', '豆包']), '出处：百度百科。一个汉字占两个字节。'); assert.equal(hide('我是文心一言，由百度开发。', ['文心一言']), '我是某 AI，由某 AI开发。');
  assert.equal(hide('I like Kimiko and Grokking.', ['Kimi', 'Grok']), 'I like Kimiko and Grokking.'); assert.equal(hide('原样', []), '原样');
});
test('去掉加粗和标题，再数字数', () => {
  assert.equal(plain('## 标题\n\n**重点**：看这里\n- 一\n* 二\n\n\n\n---\n完'), '标题\n\n重点：看这里\n· 一\n· 二\n\n完'); assert.equal(lengthOf('**你 好**\n吗'), 3);
});
test('碰巧的机会：五连胜才敢下结论', () => {
  assert.equal(luck(0, 0), 1); assert.equal(luck(1, 1), 1); assert.equal(luck(4, 0), .125); assert.equal(luck(5, 0), .0625); assert.equal(luck(0, 5), .0625); assert.ok(Math.abs(luck(7, 1) - .0703125) < 1e-9);
  assert.equal(isSure(4, 0), false); assert.equal(isSure(5, 0), true); assert.equal(need(0, 0), 5); assert.equal(need(3, 0), 2); assert.equal(need(5, 0), 0); assert.ok(isSure(3 + need(3, 2), 2)); assert.equal(isSure(3 + need(3, 2) - 1, 2), false);
});
test('同一对不管左右怎么放都算在一起', () => {
  const [match] = matches([trial([{ a: 'kimi', b: 'qianwen', choice: 'a' }]), trial([{ a: 'qianwen', b: 'kimi', choice: 'b' }]), trial([{ a: 'qianwen', b: 'kimi', choice: 'tie' }])]);
  assert.deepEqual(match, { a: 'kimi', b: 'qianwen', wins: 2, losses: 0, ties: 1 });
});
test('结论：够数才说更喜欢谁，不够就说还差几次，太多次分不出就劝收手', () => {
  const line = (wins: number, losses: number, ties = 0) => matchLine({ a: 'kimi', b: 'qianwen', wins, losses, ties }, name);
  assert.deepEqual(line(5, 0), { sure: true, text: '你更喜欢 Kimi，5 次里选了它 5 次。' }); assert.equal(line(0, 6, 1).text, '你更喜欢千问，7 次里选了它 6 次。');
  assert.equal(line(2, 0).text, 'Kimi 暂时领先，还说不准。再比 3 次都选它，才算真的更合你。'); assert.match(line(1, 1).text, /^现在平手/); assert.match(line(6, 5).text, /还分不出/);
});
test('选的那份长了一半以上才提醒', () => {
  assert.match(lengthNote(trial([{ a: 'x', b: 'y', choice: 'a' }], { x: 300, y: 100 }))!, /长的更好/); assert.equal(lengthNote(trial([{ a: 'x', b: 'y', choice: 'b' }], { x: 300, y: 100 })), null);
  assert.equal(lengthNote(trial([{ a: 'x', b: 'y', choice: 'tie' }], { x: 300, y: 100 })), null); assert.equal(lengthNote(trial([{ a: 'x', b: 'y', choice: 'a' }], { x: 0, y: 0 })), null);
});
test('存坏的记录不会让页面打不开', () => {
  for (const bad of [null, '', '{', '{}', '[1]', '[{"id":1}]', '[{"id":"a","question":"b","votes":[{"a":1}],"lengths":{}}]']) assert.deepEqual(readTrials(bad), []);
  const good = trial([{ a: 'x', b: 'y', choice: 'a' }]); assert.deepEqual(readTrials(JSON.stringify([good, 3])), [good]);
});
test('现成的题：场景对得上，每道都写了看什么；那张小表的答案算得对', () => {
  assert.equal(new Set(ASKS.map(item => item.id)).size, ASKS.length);
  for (const item of ASKS) { assert.ok(item.look.endsWith('？')); if (item.scene) assert.ok(PICKS.some(pick => pick.slug === item.scene), item.scene); }
  assert.equal(ASKS.filter(item => item.image).length, 1); assert.ok(ASKS.some(item => item.id === 'picture' && item.image));
  const table = ASKS.find(item => item.id === 'table')!, east = 120 + 135 + 128, west = 98 + 143;
  assert.ok(table.answer!.includes(`${east} 万`) && table.answer!.includes(`${west} 万`) && table.answer!.includes(`${east - west} 万`));
});
