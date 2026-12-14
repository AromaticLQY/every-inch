import type { Medium } from "./makers.ts";

/** 从 LMArena 的二十多个榜里，挑出和“普通人要做的事”对得上的。 */
export interface ArenaTest { id: string; /** 按钮上的字。 */ label: string; /** 放进句子里：“写文章，谁排在前面”。 */ doing: string; config: string; category: string; medium: Medium; /** vote：两份匿名答案让真人挑；usage：看真人用它干活时做成了没有。 */ how: "vote" | "usage"; /** 考的是什么，一句话。 */ asks: string; /** 这个分数说明不了什么。 */ blind: string; scenes: string[]; }
export const TESTS: ArenaTest[] = [
  { id: "chinese", label: "中文问答", doing: "用中文问事情", config: "text_style_control", category: "chinese", medium: "text", how: "vote", asks: "只算用中文提的问题", blind: "问什么的都有，不专门看哪一行", scenes: [] },
  { id: "writing", label: "写东西", doing: "写东西", config: "text_style_control", category: "creative_writing", medium: "text", how: "vote", asks: "写故事、文案、改稿这一类", blind: "各国语言混在一起，没有单独的中文写作榜", scenes: ["copy"] },
  { id: "business", label: "商业和财务", doing: "问商业和财务", config: "text_style_control", category: "industry_business_and_management_and_financial_operations", medium: "text", how: "vote", asks: "管理、经营、财务类的提问", blind: "考的是回答，没让它真的去算一张表", scenes: ["table", "deck"] },
  { id: "search", label: "查资料", doing: "联网查资料", config: "search_style_control", category: "overall", medium: "text", how: "vote", asks: "要联网才答得出的问题", blind: "挑答案的人不一定逐条点开过出处", scenes: ["research"] },
  { id: "document", label: "读文件", doing: "读文件", config: "document_style_control", category: "overall", medium: "text", how: "vote", asks: "上传文件，再就着文件提问", blind: "上榜的国产模型很少，没上榜不等于不行", scenes: ["table", "research"] },
  { id: "work", label: "办公任务", doing: "让它自己把活干完", config: "agent_capability", category: "work", medium: "text", how: "usage", asks: "让 AI 自己动手办完一件工作上的事", blind: "分数的算法和其他几项不同，不能放在一起比大小", scenes: ["deck", "table"] },
  { id: "webdev", label: "做网页", doing: "做网页和小工具", config: "webdev", category: "overall", medium: "text", how: "vote", asks: "一句话让它做出能点的网页", blind: "看的是做出来的样子，不看代码好不好维护", scenes: [] },
  { id: "image", label: "画图", doing: "画图", config: "text_to_image", category: "overall", medium: "image", how: "vote", asks: "同一句描述，各画一张", blind: "Midjourney 不在榜上", scenes: ["feeling"] },
  { id: "poster", label: "海报和商品图", doing: "做海报和商品图", config: "text_to_image", category: "commercial_design", medium: "image", how: "vote", asks: "海报、包装、商品图这一类描述", blind: "没有专门考中文字写得对不对", scenes: ["feeling"] },
  { id: "edit", label: "改图", doing: "改图", config: "image_edit", category: "overall", medium: "image", how: "vote", asks: "给一张图，再说要改哪里", blind: "不单独考改十遍以后像不像原来那个人", scenes: ["feeling"] },
  { id: "video", label: "做视频", doing: "做视频", config: "text_to_video", category: "overall", medium: "video", how: "vote", asks: "同一句描述，各出一段短片", blind: "比的是单个镜头，不考一集剧前后连不连得上", scenes: ["feeling"] },
];
