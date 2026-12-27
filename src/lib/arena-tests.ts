import type { Medium } from "./makers.ts";

/** 从 LMArena 的公开榜单里，挑出和“普通人要做的事”对得上的。这十一项最常用，数据跟着页面一起到；其余的在 MORE_TESTS，点开才取。 */
export interface ArenaTest { id: string; /** 按钮上的字。 */ label: string; /** 放进句子里：“写文章，谁排在前面”。 */ doing: string; config: string; category: string; medium: Medium; /** vote：两份匿名答案让真人挑；usage：看真人用它干活时做成了没有。 */ how: "vote" | "usage"; /** 考的是什么，一句话。 */ asks: string; /** 这个分数说明不了什么。 */ blind: string; scenes: string[]; }
export const TESTS: ArenaTest[] = [
  { id: "chinese", label: "中文问答", doing: "用中文问事情", config: "text_style_control", category: "chinese", medium: "text", how: "vote", asks: "只算用中文提的问题", blind: "问什么的都有，不专门看哪一行", scenes: ["translate"] },
  { id: "writing", label: "写东西", doing: "写东西", config: "text_style_control", category: "creative_writing", medium: "text", how: "vote", asks: "写故事、文案、改稿这一类", blind: "各国语言混在一起，没有单独的中文写作榜", scenes: ["copy", "resume"] },
  { id: "business", label: "商业和财务", doing: "问商业和财务", config: "text_style_control", category: "industry_business_and_management_and_financial_operations", medium: "text", how: "vote", asks: "管理、经营、财务类的提问", blind: "考的是回答，没让它真的去算一张表", scenes: ["table", "deck"] },
  { id: "search", label: "查资料", doing: "联网查资料", config: "search_style_control", category: "overall", medium: "text", how: "vote", asks: "要联网才答得出的问题", blind: "挑答案的人不一定逐条点开过出处", scenes: ["research"] },
  { id: "document", label: "读文件", doing: "读文件", config: "document_style_control", category: "overall", medium: "text", how: "vote", asks: "上传文件，再就着文件提问", blind: "上榜的国产模型很少，没上榜不等于不行", scenes: ["table", "research", "contract"] },
  { id: "work", label: "办公任务", doing: "让它自己把活干完", config: "agent_capability", category: "work", medium: "text", how: "usage", asks: "让 AI 自己动手办完一件工作上的事", blind: "分数的算法和其他几项不同，不能放在一起比大小", scenes: ["deck", "table"] },
  { id: "webdev", label: "做网页", doing: "做网页和小工具", config: "webdev", category: "overall", medium: "text", how: "vote", asks: "一句话让它做出能点的网页", blind: "看的是做出来的样子，不看代码好不好维护", scenes: ["code"] },
  { id: "image", label: "画图", doing: "画图", config: "text_to_image", category: "overall", medium: "image", how: "vote", asks: "同一句描述，各画一张", blind: "Midjourney 不在榜上", scenes: ["feeling"] },
  { id: "poster", label: "海报和商品图", doing: "做海报和商品图", config: "text_to_image", category: "commercial_design", medium: "image", how: "vote", asks: "海报、包装、商品图这一类描述", blind: "没有专门考中文字写得对不对", scenes: ["feeling", "poster"] },
  { id: "edit", label: "改图", doing: "改图", config: "image_edit", category: "overall", medium: "image", how: "vote", asks: "给一张图，再说要改哪里", blind: "不单独考改十遍以后像不像原来那个人", scenes: ["feeling", "poster"] },
  { id: "video", label: "做视频", doing: "做视频", config: "text_to_video", category: "overall", medium: "video", how: "vote", asks: "同一句描述，各出一段短片", blind: "比的是单个镜头，不考一集剧前后连不连得上", scenes: ["feeling", "video"] },
];
/** 分得更细的项目。能不能选、怎么读，和上面十一项一样；只是数据多，点到哪项取哪项。 */
export const MORE_TESTS: ArenaTest[] = [
  { id: "chat", label: "什么都聊", doing: "什么都聊", config: "text_style_control", category: "overall", medium: "text", how: "vote", asks: "各种语言、各种问题全算上，票数最多", blind: "什么都算，也就看不出哪一行特别强", scenes: [] },
  { id: "turns", label: "聊很多轮", doing: "来回聊很多轮", config: "text_style_control", category: "multi_turn", medium: "text", how: "vote", asks: "至少来回两轮的对话，看它记不记得前面说过什么", blind: "多数只有几轮，不是聊上一整天", scenes: [] },
  { id: "orders", label: "照要求做", doing: "照着要求做", config: "text_style_control", category: "instruction_following", medium: "text", how: "vote", asks: "要求写得很细的提问，比如限字数、限格式", blind: "挑答案的人不一定逐条核对过要求", scenes: ["resume", "meeting"] },
  { id: "long", label: "长提问", doing: "读很长的提问", config: "text_style_control", category: "longer_query", medium: "text", how: "vote", asks: "提问本身就很长，常常贴着一大段材料", blind: "和上传整份文件是两回事，那个看“读文件”", scenes: ["contract", "meeting"] },
  { id: "law", label: "法律和政策", doing: "问法律和政策", config: "text_style_control", category: "industry_legal_and_government", medium: "text", how: "vote", asks: "合同、法规、办事流程这一类提问", blind: "各国的法律混在一起，没有单独考中国法律，出的意见要找律师看", scenes: ["contract"] },
  { id: "health", label: "医疗健康", doing: "问医疗健康", config: "text_style_control", category: "industry_medicine_and_healthcare", medium: "text", how: "vote", asks: "症状、用药、医学知识这一类提问", blind: "选的是看着更好的回答，不是诊断对不对，身体的事要问医生", scenes: [] },
  { id: "science", label: "理科和社科", doing: "问理科和社科", config: "text_style_control", category: "industry_life_and_physical_and_social_science", medium: "text", how: "vote", asks: "生物、物理、化学、社会科学的提问", blind: "挑答案的人不一定是这一行的，硬核的看“研究生理科题”", scenes: [] },
  { id: "maths", label: "数学", doing: "算数学", config: "text_style_control", category: "math", medium: "text", how: "vote", asks: "从算术到证明，各种数学提问", blind: "看的是哪份更让人信服，答案对不对看“难数学题”", scenes: ["homework"] },
  { id: "coding", label: "写代码", doing: "写代码", config: "text_style_control", category: "coding", medium: "text", how: "vote", asks: "贴代码、问报错、要一段程序", blind: "只看一问一答，不是让它去改一整个项目", scenes: ["code"] },
  { id: "hard", label: "难问题", doing: "答难问题", config: "text_style_control", category: "hard_prompts", medium: "text", how: "vote", asks: "又具体又绕、要动脑子才答得好的提问", blind: "问题以英文为主", scenes: [] },
  { id: "expert", label: "行家的问题", doing: "答行家的问题", config: "text_style_control", category: "expert", medium: "text", how: "vote", asks: "内行才会问的问题", blind: "题少、票也少，误差比别的项大", scenes: [] },
  { id: "agentcode", label: "自己改代码", doing: "让它自己改代码", config: "agent_capability", category: "code", medium: "text", how: "usage", asks: "让 AI 自己动手改项目、跑程序", blind: "分数的算法和投票的不同，不能放在一起比大小", scenes: ["code"] },
  { id: "vision", label: "看图回答", doing: "看图回答", config: "vision_style_control", category: "overall", medium: "text", how: "vote", asks: "发一张图，再就着图提问", blind: "什么图都有，不专门看哪一种", scenes: [] },
  { id: "visionzh", label: "中文看图", doing: "用中文问图", config: "vision_style_control", category: "chinese", medium: "text", how: "vote", asks: "发一张图，用中文提问", blind: "票数比看图总榜少，误差也大", scenes: ["homework"] },
  { id: "ocr", label: "认图里的字", doing: "认图里的字", config: "vision_style_control", category: "ocr", medium: "text", how: "vote", asks: "截图、票据、拍照的文件，要它把字读出来", blind: "没有单独考手写的中文", scenes: ["contract"] },
  { id: "homework", label: "拍照问作业", doing: "拍照问作业", config: "vision_style_control", category: "homework", medium: "text", how: "vote", asks: "拍一道题，让它讲怎么做", blind: "看的是讲得好不好，答案自己还要核", scenes: ["homework"] },
  { id: "diagram", label: "看图表", doing: "看图表", config: "vision_style_control", category: "diagram", medium: "text", how: "vote", asks: "流程图、统计图、示意图，让它说清楚", blind: "数字读得准不准，没有逐个核对", scenes: [] },
  { id: "portrait", label: "画人像", doing: "画人像", config: "text_to_image", category: "portraits", medium: "image", how: "vote", asks: "人物照、头像这一类描述", blind: "不考连画十张还是不是同一张脸", scenes: [] },
  { id: "photo", label: "像真照片", doing: "画得像真照片", config: "text_to_image", category: "photorealistic", medium: "image", how: "vote", asks: "要求写实、像拍出来的", blind: "看着像照片，不等于细节是对的", scenes: [] },
  { id: "lettering", label: "图里写字", doing: "在图里写字", config: "text_to_image", category: "text_rendering", medium: "image", how: "vote", asks: "画面里要有字的描述", blind: "以英文为主，中文字写得对不对要自己看", scenes: ["poster"] },
  { id: "cartoon", label: "漫画和卡通", doing: "画漫画和卡通", config: "text_to_image", category: "cartoon", medium: "image", how: "vote", asks: "动漫、插画、卡通人物", blind: "不考多格漫画前后连不连得上", scenes: [] },
  { id: "art", label: "艺术画", doing: "画艺术画", config: "text_to_image", category: "art", medium: "image", how: "vote", asks: "油画、水彩、抽象这一类描述", blind: "好不好看因人而异，这里是多数人的口味", scenes: [] },
  { id: "blend", label: "几张图合一", doing: "把几张图合成一张", config: "image_edit", category: "multi_image_edit", medium: "image", how: "vote", asks: "给几张图，要它合到一起", blind: "上榜的比“改图”少", scenes: [] },
  { id: "animate", label: "图变视频", doing: "把图变成视频", config: "image_to_video", category: "overall", medium: "video", how: "vote", asks: "给一张图，让它动起来", blind: "比的是单个镜头，不考换了镜头人还像不像", scenes: ["video"] },
];
/** 选项目的时候按这个分组。 */
export const TEST_GROUPS: { title: string; ids: string[] }[] = [
  { title: "日常提问", ids: ["chinese", "chat", "turns", "orders", "long", "hard"] },
  { title: "动笔和办公", ids: ["writing", "business", "search", "document", "work"] },
  { title: "专业问题", ids: ["law", "health", "science", "maths", "expert"] },
  { title: "写程序", ids: ["webdev", "coding", "agentcode"] },
  { title: "看图", ids: ["vision", "visionzh", "ocr", "homework", "diagram"] },
  { title: "画图", ids: ["image", "poster", "edit", "portrait", "photo", "lettering", "cartoon", "art", "blend"] },
  { title: "做视频", ids: ["video", "animate"] },
];
export const ALL_TESTS: ArenaTest[] = [...TESTS, ...MORE_TESTS];
/** 一件事对得上哪几项。 */
export const testsFor = (slug: string): ArenaTest[] => ALL_TESTS.filter(item => item.scenes.includes(slug));
export const testOf = (id: string): ArenaTest | undefined => ALL_TESTS.find(item => item.id === id);
