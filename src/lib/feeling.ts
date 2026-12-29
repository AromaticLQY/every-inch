/** 感觉卡：把一句抽象的感觉，定成三种颜色、一个视角、几样东西。全部在浏览器里算，不调用 AI。 */
export const ANGLES = [{ id: "top", label: "从上往下拍" }, { id: "level", label: "平着看过去" }, { id: "window", label: "隔着窗往里看" }, { id: "close", label: "凑近了只拍东西" }] as const;
export type Angle = typeof ANGLES[number]["id"];
export type Feeling = { moment: string; details: string; avoid: string; places: string; colors: [string, string, string]; angle: Angle; gives: "alone" | "together" };
export const SAMPLE_FEELING: Feeling = { moment: "夜里十一点，洗衣房只剩一台还在转", details: "滚筒闷闷的响声\n长椅上半杯凉掉的豆浆\n地砖有点潮", avoid: "微笑的人、英文招牌、励志的话", places: "末班公交的最后一排\n还亮着灯的便利店\n楼顶晾床单的绳子", colors: ["#1c2b4a", "#e8b04b", "#d9e2dc"], angle: "window", gives: "alone" };
export const lines = (text: string) => text.split(/\n+/).map(item => item.trim()).filter(Boolean);
const VAGUE = ["治愈", "孤独", "松弛", "氛围", "高级", "温暖", "浪漫", "电影感", "自由", "美好", "幸福", "emo", "故事感"];
/** 找出还停在形容词上的地方。 */
export const vagueWords = (feeling: Feeling) => VAGUE.filter(word => `${feeling.moment}\n${feeling.details}\n${feeling.places}`.includes(word));
/** 卡片上的字永远读得清：深底配浅字，浅底配深字。 */
export function inkOn(hex: string): string {
  const [r, g, b] = [1, 3, 5].map(index => { const value = parseInt(hex.slice(index, index + 2), 16) / 255; return value <= .03928 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4; });
  return .2126 * r + .7152 * g + .0722 * b > .179 ? "#14171c" : "#fffdf9";
}
const angleLabel = (angle: Angle) => ANGLES.find(item => item.id === angle)!.label;
export function imagePrompt(feeling: Feeling, scene = feeling.moment): string {
  return [`画面：${scene || "【写一个瞬间】"}`, `画面里要有：${lines(feeling.details).join("；") || "【写三样东西】"}`, `视角：${angleLabel(feeling.angle)}`, `只用这三种颜色：${feeling.colors.join("、")}。第一种铺底，第二种只用在光上，第三种做点缀`, ...(feeling.avoid ? [`不要出现：${feeling.avoid}`] : []), "上方三分之一留空，我自己写字。图里不要有文字。"].join("\n");
}
export function seriesPrompt(feeling: Feeling): string {
  const places = lines(feeling.places);
  return [`附上的是第一张。接下来要 ${places.length || "【几】"} 张，和它是同一个系列。`, "", `三样不许变：`, `- 颜色：${feeling.colors.join("、")}`, `- 视角：${angleLabel(feeling.angle)}`, `- 语气：安静，不煽情，不解释`, "", "只换地点：", ...(places.length ? places.map((place, index) => `${index + 1}. ${place}`) : ["1. 【地点】"]), "", ...(feeling.avoid ? [`每张都不要出现：${feeling.avoid}`] : []), "一次只出一张，等我说“下一张”再继续。"].join("\n");
}

export const FEELING_KEY = "every-inch:feeling:v1";
/** 读回上次填的卡片；存的东西坏了就当没有。 */
export function readFeeling(): Feeling | null {
  try {
    const value = JSON.parse(localStorage.getItem(FEELING_KEY) || "null") as Partial<Feeling> | null;
    if (!value || !Array.isArray(value.colors) || value.colors.length !== 3 || !value.colors.every(color => /^#[0-9a-f]{6}$/i.test(color))) return null;
    const text = (item: unknown) => typeof item === "string" ? item.slice(0, 400) : "";
    return { moment: text(value.moment), details: text(value.details), avoid: text(value.avoid), places: text(value.places), colors: value.colors as Feeling["colors"], angle: ANGLES.some(item => item.id === value.angle) ? value.angle as Angle : "level", gives: value.gives === "together" ? "together" : "alone" };
  } catch { return null; }
}
