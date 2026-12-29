/** 榜单里写的是公司和型号，普通人认识的是产品。这里把两边对上。 */
export interface Maker { /** 写字、查资料时叫什么。 */ name: string; /** 画图时叫什么，和写字的不是一个产品才写。 */ image?: string; video?: string; company: string; /** 在国内不用额外条件就能打开。 */ home: boolean; /** 国内公司做的，普通人在国内能不能直接用，还没核到。这种不算“国内直接能用”，也不算“国外的”。 */ unsure?: true; }
export const MAKERS: Record<string, Maker> = {
  openai: { name: "ChatGPT", video: "Sora", company: "OpenAI", home: false },
  anthropic: { name: "Claude", company: "Anthropic", home: false },
  google: { name: "Gemini", company: "谷歌", home: false },
  xai: { name: "Grok", company: "xAI", home: false },
  meta: { name: "Meta AI", company: "Meta", home: false },
  perplexity: { name: "Perplexity", company: "Perplexity", home: false },
  amazon: { name: "亚马逊", company: "亚马逊", home: false },
  "microsoft-ai": { name: "微软 MAI", company: "微软", home: false },
  mistral: { name: "Mistral", company: "Mistral", home: false },
  reve: { name: "Reve", company: "Reve", home: false },
  ideogram: { name: "Ideogram", company: "Ideogram", home: false },
  bfl: { name: "FLUX", company: "Black Forest Labs", home: false },
  krea: { name: "Krea", company: "Krea", home: false },
  runway: { name: "Runway", company: "Runway", home: false },
  "luma-ai": { name: "Luma", company: "Luma AI", home: false },
  recraft: { name: "Recraft", company: "Recraft", home: false },
  pruna: { name: "Pruna", company: "Pruna AI", home: false },
  nvidia: { name: "Nemotron", image: "Cosmos", company: "英伟达", home: false },
  thinky: { name: "Inkling", company: "Thinking Machines", home: false },
  alibaba: { name: "千问", video: "通义万相", company: "阿里", home: true },
  moonshot: { name: "Kimi", company: "月之暗面", home: true },
  deepseek: { name: "DeepSeek", company: "深度求索", home: true },
  bytedance: { name: "豆包", image: "即梦", video: "即梦", company: "字节", home: true },
  tencent: { name: "元宝", image: "腾讯混元", video: "腾讯混元", company: "腾讯", home: true },
  baidu: { name: "文心一言", company: "百度", home: true },
  zai: { name: "智谱清言", image: "智谱", company: "智谱", home: true },
  minimax: { name: "MiniMax", video: "海螺", company: "MiniMax", home: true },
  xiaomi: { name: "小米 MiMo", company: "小米", home: true },
  stepfun: { name: "阶跃 AI", company: "阶跃星辰", home: true },
  kling: { name: "可灵", company: "快手", home: true },
  shengshu: { name: "Vidu", company: "生数科技", home: true },
  aorizon: { name: "HappyHorse", company: "阿里", home: false, unsure: true },
  skyreel: { name: "SkyReels", company: "昆仑万维", home: false, unsure: true },
  hidream: { name: "智象", company: "智象未来", home: false, unsure: true },
  pixverse: { name: "PixVerse", company: "爱诗科技", home: false, unsure: true },
};
/** 国内直接能用、国外的，还是国内公司但没核到。颜色和分组都从这里来。 */
export type From = "home" | "away" | "unsure";
export const fromOrg = (item: { home: boolean; unsure?: true }): From => item.home ? "home" : item.unsure ? "unsure" : "away";
export const FROM_NAME: Record<From, string> = { home: "国内直接能用", away: "国外的", unsure: "国内公司，能不能直接用没核到" };
/** 型号名和英文名，搜的时候也认。 */
const ALSO: Record<string, string[]> = { openai: ["gpt"], google: ["nano banana", "veo"], alibaba: ["qwen", "通义", "通义千问"], bytedance: ["seedream", "seedance", "jimeng"], tencent: ["hunyuan", "混元"], baidu: ["ernie", "文心"], zai: ["glm", "chatglm"], minimax: ["hailuo"], xiaomi: ["mimo"], stepfun: ["阶跃"], kling: ["kling"], bfl: ["black forest labs"], "microsoft-ai": ["微软"], pixverse: ["拍我ai", "拍我"], hidream: ["hidream", "vivago"], shengshu: ["生数"], skyreel: ["天工"], nvidia: ["英伟达", "nvidia"], thinky: ["thinking machines"] };
/** 搜的是不是某家的产品。中文看有没有提到，英文要整个词对上；公司名得只搜它，免得“小米手机文案”也算。 */
export function makersIn(query: string): string[] {
  const text = query.trim().toLowerCase();
  if (text.length < 2) return [];
  const said = (name: string) => /[a-z]/.test(name) ? new RegExp(`(?<![a-z])${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-z])`).test(text) : text.includes(name);
  return Object.entries(MAKERS).filter(([org, maker]) => { const names = [maker.name, maker.image, maker.video, ...(ALSO[org] ?? [])].flatMap(name => name ? [name.toLowerCase()] : []); return maker.company.toLowerCase() === text || names.some(name => said(name) || name.startsWith(text)); }).map(([org]) => org);
}
export type Medium = "text" | "image" | "video";
export const productName = (org: string, medium: Medium): string => { const maker = MAKERS[org]; return maker ? (medium === "text" ? maker.name : maker[medium] ?? maker.name) : org; };
