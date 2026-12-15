/** 自己盲测：把几份答案遮住名字、打乱左右，选完再揭晓。全在浏览器里算，什么都不上传。 */
export type Choice = "a" | "b" | "tie";
export interface Bout { a: string; b: string; }
export interface Vote extends Bout { choice: Choice; }
/** 记下来的只有题目开头、谁赢了谁、各写了多长，不记答案原文。 */
export interface Trial { id: string; at: string; question: string; votes: Vote[]; lengths: Record<string, number>; }

/** 每两份都比一次，先后和左右都打乱。 */
export function bouts(keys: string[], random: () => number = Math.random): Bout[] {
  const list = keys.flatMap((a, index) => keys.slice(index + 1).map(b => random() < .5 ? { a, b } : { a: b, b: a }));
  for (let index = list.length - 1; index > 0; index--) { const other = Math.floor(random() * (index + 1)); [list[index], list[other]] = [list[other], list[index]]; }
  return list;
}

/** 答案里常会自报家门，遮住才公平。每个名字连同它的别名一起盖掉。别名是正则写法，“百度百科”这种出处不盖。 */
const ALIAS: Record<string, string[]> = {
  Kimi: ["月之暗面", "Moonshot AI", "Moonshot"], 千问: ["通义千问", "通义", "Qwen", "阿里云", "阿里巴巴"], 豆包: ["Doubao", "字节跳动"], DeepSeek: ["深度求索"], 元宝: ["腾讯元宝", "腾讯混元", "混元", "Hunyuan"],
  ChatGPT: ["OpenAI", "GPT"], Claude: ["Anthropic"], Gemini: ["Google(?! ?(?:Maps|Scholar|Docs|Sheets|Search))", "谷歌(?!地图|学术|搜索|表格)"], 文心一言: ["文心", "ERNIE", "百度(?!百科|地图|网盘|知道|文库|经验|一下)"], 智谱清言: ["智谱", "清言", "ChatGLM", "GLM"], Grok: ["xAI"], MiniMax: ["海螺"],
};
const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export function hide(text: string, names: string[]): string {
  const words = [...new Set(names.flatMap(name => [escape(name), ...(ALIAS[name] ?? [])]))].sort((a, b) => b.length - a.length);
  return words.length ? text.replace(new RegExp(words.map(word => /^[A-Za-z]/.test(word) ? `(?<![A-Za-z])${word}(?![A-Za-z])` : word).join("|"), "gi"), "某 AI") : text;
}
/** 去掉加粗、标题这些记号，只比内容。排得花的答案容易让人多看一眼。 */
export const plain = (text: string): string => text.replace(/\r/g, "").replace(/^#{1,6}\s+/gm, "").replace(/\*\*(.+?)\*\*/g, "$1").replace(/__(.+?)__/g, "$1").replace(/^\s*[-*]\s+/gm, "· ").replace(/^\s*(?:-{3,}|\*{3,})\s*$/gm, "").replace(/\n{3,}/g, "\n\n").trim();
export const lengthOf = (text: string): number => plain(text).replace(/\s/g, "").length;

/** 如果其实不分高下，光靠碰巧选成这样或更偏的机会有多大。打平的不算。 */
export function luck(wins: number, losses: number): number {
  const total = wins + losses, most = Math.max(wins, losses);
  if (!total) return 1;
  let sum = 0, ways = 1;
  for (let index = 0; index <= total; index++) { if (index >= most) sum += ways; ways = ways * (total - index) / (index + 1); }
  return Math.min(1, 2 * sum / 2 ** total);
}
/** 碰巧的机会不到一成，才敢说更喜欢谁。 */
export const SURE = .1;
export const isSure = (wins: number, losses: number) => luck(wins, losses) < SURE;
/** 领先的那款还要连赢几题，才说得准。 */
export function need(wins: number, losses: number): number {
  const high = Math.max(wins, losses), low = Math.min(wins, losses);
  for (let more = 0; more < 60; more++) if (isSure(high + more, low)) return more;
  return 60;
}

export interface Match { a: string; b: string; wins: number; losses: number; ties: number; }
/** 按两两来数。同一对不管左右怎么放，都算在一起。 */
export function matches(trials: Trial[]): Match[] {
  const found = new Map<string, Match>();
  for (const vote of trials.flatMap(item => item.votes)) {
    const [a, b] = [vote.a, vote.b].sort(), key = `${a}|${b}`, match = found.get(key) ?? { a, b, wins: 0, losses: 0, ties: 0 };
    if (vote.choice === "tie") match.ties++; else if ((vote.choice === "a" ? vote.a : vote.b) === a) match.wins++; else match.losses++;
    found.set(key, match);
  }
  return [...found.values()].sort((x, y) => (y.wins + y.losses + y.ties) - (x.wins + x.losses + x.ties));
}
/** 一句结论，不够数就说还差几题。 */
export function matchLine(match: Match, nameOf: (key: string) => string): { text: string; sure: boolean } {
  const { wins, losses, ties } = match, total = wins + losses + ties, ahead = wins === losses ? null : nameOf(wins > losses ? match.a : match.b), high = Math.max(wins, losses);
  const lead = (text: string) => `${/^[A-Za-z]/.test(text) ? " " : ""}${text}`, tail = (text: string) => `${text}${/[A-Za-z]$/.test(text) ? " " : ""}`;
  if (isSure(wins, losses)) return { sure: true, text: `你更喜欢${lead(ahead!)}，${total} 次里选了它 ${high} 次。` };
  if (total >= 10) return { sure: false, text: `比了 ${total} 次还分不出。那就挑便宜的、顺手的那个。` };
  return { sure: false, text: ahead ? `${tail(ahead)}暂时领先，还说不准。再比 ${need(wins, losses)} 次都选它，才算真的更合你。` : `现在平手。再比 ${need(wins, losses)} 次都选同一款，才说得准。` };
}
/** 选的那份明显更长，就提醒一句。 */
export function lengthNote(trial: Trial): string | null {
  const long = trial.votes.filter(vote => { if (vote.choice === "tie") return false; const [won, lost] = vote.choice === "a" ? [vote.a, vote.b] : [vote.b, vote.a]; return trial.lengths[lost] > 0 && trial.lengths[won] >= trial.lengths[lost] * 1.5; });
  return long.length ? "你选的那份长了一半以上。人容易觉得长的更好，下一题可以在题目里写死字数。" : null;
}
/** 读浏览器里存的记录。坏了就当没有，不报错。 */
export function readTrials(raw: string | null): Trial[] {
  try {
    const value: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(value) ? value.filter((item): item is Trial => Boolean(item) && typeof item.id === "string" && typeof item.question === "string" && Array.isArray(item.votes) && item.votes.every((vote: Vote) => typeof vote?.a === "string" && typeof vote.b === "string" && ["a", "b", "tie"].includes(vote.choice)) && typeof item.lengths === "object" && item.lengths !== null).slice(0, 200) : [];
  } catch { return []; }
}
