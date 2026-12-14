/** 榜单里写的是公司和型号，普通人认识的是产品。这里把两边对上。 */
export interface Maker { /** 写字、查资料时叫什么。 */ name: string; /** 画图时叫什么，和写字的不是一个产品才写。 */ image?: string; video?: string; company: string; /** 在国内不用额外条件就能打开。 */ home: boolean; }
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
};
export type Medium = "text" | "image" | "video";
export const productName = (org: string, medium: Medium): string => { const maker = MAKERS[org]; return maker ? (medium === "text" ? maker.name : maker[medium] ?? maker.name) : org; };
