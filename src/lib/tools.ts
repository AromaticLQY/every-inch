/** 工具的首字方块：一个字、一种颜色，全站同一个工具永远长一样。没有用各家的商标图。 */
export interface ToolLook { mark: string; color: string; /** 工具库里的哪一条；没收录就不写。 */ product?: string; }
export const TOOLS: Record<string, ToolLook> = {
  Kimi: { mark: "K", color: "#1b1b19", product: "kimi" }, "Kimi Work": { mark: "K", color: "#1b1b19", product: "kimi" },
  豆包: { mark: "豆", color: "#2a65f7", product: "doubao" }, 豆包工作: { mark: "豆", color: "#2a65f7", product: "doubao" },
  千问: { mark: "千", color: "#6a4be0", product: "qianwen" }, 千问办公: { mark: "千", color: "#6a4be0", product: "qianwen" },
  DeepSeek: { mark: "D", color: "#1f52d6", product: "deepseek" },
  ChatGPT: { mark: "G", color: "#0c7d62", product: "chatgpt" }, "ChatGPT 深度研究": { mark: "G", color: "#0c7d62", product: "chatgpt" }, "ChatGPT 联网": { mark: "G", color: "#0c7d62", product: "chatgpt" },
  Claude: { mark: "C", color: "#bf5432", product: "claude" }, "Claude 联网": { mark: "C", color: "#bf5432", product: "claude" },
  Gemini: { mark: "Ge", color: "#1769c9", product: "gemini" }, "Gemini 深度研究": { mark: "Ge", color: "#1769c9", product: "gemini" }, "Gemini 联网": { mark: "Ge", color: "#1769c9", product: "gemini" },
  "Gemini Notebook": { mark: "N", color: "#33566f", product: "notebooklm" }, "Gemini Notebook（原 NotebookLM）": { mark: "N", color: "#33566f", product: "notebooklm" },
  飞书文档与表格: { mark: "飞", color: "#2558d9", product: "feishu" }, Notion: { mark: "No", color: "#2d2d2a", product: "notion" }, Canva: { mark: "Ca", color: "#007f86", product: "canva" }, "Adobe Express": { mark: "A", color: "#b3261e", product: "adobe-express" },
  Karakeep: { mark: "Kk", color: "#4b5563", product: "karakeep" }, Napkin: { mark: "Na", color: "#8b4a1f", product: "napkin" }, "LibreOffice Calc": { mark: "L", color: "#1a7a3a", product: "libreoffice" }, "Python CSV 配方": { mark: "Py", color: "#30628c", product: "python-csv" }, 元宝: { mark: "元", color: "#0f7a55", product: "yuanbao" },
  WorkBuddy: { mark: "Wb", color: "#0a7d8c", product: "workbuddy" },
  "WPS AI": { mark: "W", color: "#c9352b", product: "wps-ai" }, 百度文库: { mark: "文", color: "#2a36c8", product: "wenku" }, 百度搭子: { mark: "搭", color: "#2a36c8" }, 文心一言: { mark: "心", color: "#2a36c8", product: "baidu" },
  智谱清言: { mark: "智", color: "#3557c7", product: "zai" }, 智谱: { mark: "智", color: "#3557c7", product: "zai" }, "小米 MiMo": { mark: "米", color: "#b5470f" }, MiniMax: { mark: "Mi", color: "#b3264e", product: "minimax" }, 海螺: { mark: "螺", color: "#b3264e", product: "hailuo" }, "阶跃 AI": { mark: "阶", color: "#2c5f9e", product: "stepfun" }, 可灵: { mark: "灵", color: "#1f6f4d", product: "kling" }, 通义万相: { mark: "万", color: "#6a4be0" }, 腾讯混元: { mark: "混", color: "#0f7a55" },
  "Meta AI": { mark: "Me", color: "#1a5fc4" }, Mistral: { mark: "Mt", color: "#a8480a" }, 亚马逊: { mark: "亚", color: "#7a5410" }, "微软 MAI": { mark: "微", color: "#0f6a8c" }, Sora: { mark: "So", color: "#0c7d62" }, Reve: { mark: "Re", color: "#57606a" }, Ideogram: { mark: "Id", color: "#6b4a8a" }, FLUX: { mark: "Fl", color: "#33333d" }, Krea: { mark: "Kr", color: "#57606a" },
  扣子: { mark: "扣", color: "#4a44c9" }, Gamma: { mark: "Ga", color: "#8a2f9e", product: "gamma" }, 即梦: { mark: "梦", color: "#00706f", product: "jimeng" }, Midjourney: { mark: "M", color: "#33333d", product: "midjourney" },
  小浣熊: { mark: "熊", color: "#7a5a2e" }, 讯飞星火: { mark: "讯", color: "#2b6cb0" }, 纳米: { mark: "纳", color: "#39734a" },
  Perplexity: { mark: "P", color: "#1c6b73" }, Grok: { mark: "X", color: "#3a3a3a" }, Salesforce: { mark: "S", color: "#0b6cb5" },
  Vidu: { mark: "Vi", color: "#4a5a1e" }, 谷歌翻译: { mark: "译", color: "#1a6fb0" },
  Perceptis: { mark: "Pe", color: "#57606a" }, Oria: { mark: "O", color: "#57606a" }, "Plus AI": { mark: "P+", color: "#57606a" },
  Rows: { mark: "R", color: "#57606a" }, Shortcut: { mark: "Sh", color: "#57606a" }, Excel: { mark: "X", color: "#1d6f42" }, 谷歌表格: { mark: "表", color: "#1a7d36" }, Julius: { mark: "J", color: "#57606a" },
};
/** 国外的产品，国内要额外条件才能用。图里用橙色，其余用蓝色。 */
const AWAY = /^(ChatGPT|Claude|Gemini|Perplexity|Grok|Gamma|Salesforce|Perceptis|Oria|Plus AI|Rows|Shortcut|Julius|Excel|谷歌表格|Midjourney|Notion|Canva|Adobe|Napkin|Sora|Reve|FLUX|Krea|Ideogram|Mistral|Pika|Meta AI|微软 MAI|亚马逊|谷歌翻译)/;
export const isAway = (name: string): boolean => AWAY.test(name);
export const lookOf = (name: string): ToolLook => TOOLS[name] ?? { mark: [...name][0] ?? "?", color: "#57606a" };
export const productOf = (name: string): string | undefined => TOOLS[name]?.product;
/** 夹在中文里时，英文名两边空一格，中文名不空。 */
export const inline = (name: string): string => `${/^[A-Za-z]/.test(name) ? " " : ""}${name}${/[A-Za-z]$/.test(name) ? " " : ""}`;
