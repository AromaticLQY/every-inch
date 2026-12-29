/** 工具的首字方块：一个字，全站同一个工具永远长一样。颜色只说一件事：国内还是国外。没有用各家的商标图。 */
export interface ToolLook { mark: string; /** 工具库里的哪一条；没收录就不写。 */ product?: string; }
export const TOOLS: Record<string, ToolLook> = {
  Kimi: { mark: "K", product: "kimi" }, "Kimi Work": { mark: "K", product: "kimi" },
  豆包: { mark: "豆", product: "doubao" }, 豆包工作: { mark: "豆", product: "doubao" },
  千问: { mark: "千", product: "qianwen" }, 千问办公: { mark: "千", product: "qianwen" },
  DeepSeek: { mark: "D", product: "deepseek" },
  ChatGPT: { mark: "G", product: "chatgpt" }, "ChatGPT 深度研究": { mark: "G", product: "chatgpt" }, "ChatGPT 联网": { mark: "G", product: "chatgpt" },
  Claude: { mark: "C", product: "claude" }, "Claude 联网": { mark: "C", product: "claude" },
  Gemini: { mark: "Ge", product: "gemini" }, "Gemini 深度研究": { mark: "Ge", product: "gemini" }, "Gemini 联网": { mark: "Ge", product: "gemini" },
  "Gemini Notebook": { mark: "N", product: "notebooklm" }, "Gemini Notebook（原 NotebookLM）": { mark: "N", product: "notebooklm" },
  飞书文档与表格: { mark: "飞", product: "feishu" }, Notion: { mark: "No", product: "notion" }, Canva: { mark: "Ca", product: "canva" }, "Adobe Express": { mark: "A", product: "adobe-express" },
  Karakeep: { mark: "Kk", product: "karakeep" }, Napkin: { mark: "Na", product: "napkin" }, "LibreOffice Calc": { mark: "L", product: "libreoffice" }, "Python CSV 配方": { mark: "Py", product: "python-csv" }, 元宝: { mark: "元", product: "yuanbao" },
  WorkBuddy: { mark: "Wb", product: "workbuddy" },
  AiPPT: { mark: "Ai", product: "aippt" }, "夸克 PPT": { mark: "夸", product: "quark-ppt" }, "美图 LivePPT": { mark: "美", product: "liveppt" }, iSlide: { mark: "iS", product: "islide" },
  "WPS AI": { mark: "W", product: "wps-ai" }, 百度文库: { mark: "文", product: "wenku" }, 百度搭子: { mark: "搭" }, 文心一言: { mark: "心", product: "baidu" },
  智谱清言: { mark: "智", product: "zai" }, 智谱: { mark: "智", product: "zai" }, "小米 MiMo": { mark: "米" }, MiniMax: { mark: "Mi", product: "minimax" }, 海螺: { mark: "螺", product: "hailuo" }, "阶跃 AI": { mark: "阶", product: "stepfun" }, 可灵: { mark: "灵", product: "kling" }, 通义万相: { mark: "万" }, 腾讯混元: { mark: "混" },
  "Meta AI": { mark: "Me" }, Mistral: { mark: "Mt" }, 亚马逊: { mark: "亚" }, "微软 MAI": { mark: "微" }, Sora: { mark: "So" }, Reve: { mark: "Re" }, Ideogram: { mark: "Id" }, FLUX: { mark: "Fl" }, Krea: { mark: "Kr" },
  扣子: { mark: "扣" }, Gamma: { mark: "Ga", product: "gamma" }, 即梦: { mark: "梦", product: "jimeng" }, Midjourney: { mark: "M", product: "midjourney" },
  小浣熊: { mark: "熊" }, 讯飞星火: { mark: "讯" }, 纳米: { mark: "纳" },
  Perplexity: { mark: "P" }, Grok: { mark: "X" }, Salesforce: { mark: "S" },
  Vidu: { mark: "Vi" }, Runway: { mark: "Rw" }, Luma: { mark: "Lu" }, Recraft: { mark: "Rc" }, Pruna: { mark: "Pr" }, Nemotron: { mark: "Ne" }, Cosmos: { mark: "Cs" }, Inkling: { mark: "In" }, HappyHorse: { mark: "HH" }, SkyReels: { mark: "Sk" }, 智象: { mark: "象" }, PixVerse: { mark: "Px" }, 谷歌翻译: { mark: "译" },
  Perceptis: { mark: "Pe" }, Oria: { mark: "O" }, "Plus AI": { mark: "P+" },
  Rows: { mark: "R" }, Shortcut: { mark: "Sh" }, Excel: { mark: "X" }, 谷歌表格: { mark: "表" }, Julius: { mark: "J" },
};
/** 国外的产品，国内要额外条件才能用。图里用橙色，其余用蓝色。 */
const AWAY = /^(ChatGPT|Claude|Gemini|Perplexity|Grok|Gamma|Salesforce|Perceptis|Oria|Plus AI|Rows|Shortcut|Julius|Excel|谷歌表格|Midjourney|Notion|Canva|Adobe|Napkin|Sora|Reve|FLUX|Krea|Ideogram|Mistral|Pika|Meta AI|微软 MAI|亚马逊|谷歌翻译|Runway|Luma|Recraft|Pruna|Nemotron|Cosmos|Inkling)/;
export const isAway = (name: string): boolean => AWAY.test(name);
/** 装在自己电脑上的，不分国内国外；还有几家国内公司，普通人能不能直接用没核到。都不上色。 */
const PLAIN = /^(Karakeep|LibreOffice|Python|HappyHorse|SkyReels|智象|PixVerse)/;
/** 方块的颜色：国内直接能用、国外、说不上。没收录的不乱标。 */
export const fromOf = (name: string): "home" | "away" | undefined => isAway(name) ? "away" : TOOLS[name] && !PLAIN.test(name) ? "home" : undefined;
export const lookOf = (name: string): ToolLook => TOOLS[name] ?? { mark: [...name][0] ?? "?" };
export const productOf = (name: string): string | undefined => TOOLS[name]?.product;
/** 夹在中文里时，英文名两边空一格，中文名不空。 */
export const inline = (name: string): string => `${/^[A-Za-z]/.test(name) ? " " : ""}${name}${/[A-Za-z]$/.test(name) ? " " : ""}`;
