/** 名词解释。一句话说清是什么，再说碰到它时该怎么办。查得到的数不写在这里，免得过期。 */
export interface Word { id: string; name: string; /** 别的叫法，搜得到。 */ also?: string[]; group: string; is: string; so: string; note?: string; }
export const WORD_GROUPS = ["选型号时会看到", "看分数时会看到", "用的时候会碰到", "接进程序、自己装", "画图和做视频"];
const [PICK, SCORE, USE, BUILD, DRAW] = WORD_GROUPS;
export const GLOSSARY: Word[] = [
  { id: "model", name: "型号", also: ["模型", "大模型", "model"], group: PICK, is: "真正在干活的那个大脑。ChatGPT、Kimi 是产品，里面换着装 GPT、K3 这些型号。", so: "说“某某 AI 不好用”之前，先看看自己用的是哪一款。", note: "lines" },
  { id: "flagship", name: "旗舰和小号", also: ["Pro", "Max", "Flash", "Mini", "Lite", "Haiku", "Opus"], group: PICK, is: "同一家会出好几档。名字带 Pro、Max、Opus 的多半大而贵，带 Flash、Mini、Lite、Haiku 的小而快。", so: "先用小的，答不好再往上换。", note: "lines" },
  { id: "thinking", name: "思考", also: ["推理", "深度思考", "推理模型", "reasoning", "thinking"], group: PICK, is: "先在草稿上推一遍，再给答案。有的型号能自己定想多久。", so: "算账、读合同时打开；改个句子、问个常识，关掉更快。", note: "think" },
  { id: "context", name: "上下文", also: ["上下文窗口", "context"], group: PICK, is: "一次对话里它看得见的全部内容：你说的、它答的、传的文件，都算在里面。", so: "聊太久它会忘掉前面的。换话题就开新对话，要紧的要求重说一遍。", note: "context" },
  { id: "token", name: "token", also: ["词元", "令牌"], group: PICK, is: "模型读写的最小单位，计费也按它算。一个汉字大约折 0.6 个，一个英文字母大约折 0.3 个。", so: "看到“100 万 token”，心里换成一百六十多万个汉字。", note: "context" },
  { id: "multimodal", name: "多模态", also: ["multimodal", "看图", "听声音"], group: PICK, is: "除了文字，还能读图片、声音或者视频。", so: "能读图不等于能画图，这是两种本事，分开看。" },
  { id: "preview", name: "预览版", also: ["preview", "beta", "实验版"], group: PICK, is: "先放出来给人试的版本，正式版可能不一样，也可能突然下架。", so: "自己玩可以，别把每天要跑的活接在上面。" },
  { id: "cutoff", name: "知识截止", also: ["训练截止", "knowledge cutoff"], group: PICK, is: "它学到哪一天为止。之后发生的事，它自己并不知道。", so: "问新闻、新规定、新价格，一定让它联网查。" },

  { id: "blind-test", name: "盲测", also: ["Arena", "LMArena", "竞技场"], group: SCORE, is: "两份匿名答案摆在一起，真人挑更好的那份，挑完才知道是谁写的。", so: "看的是人喜不喜欢。有标准答案的活，还要看考试分。", note: "vote" },
  { id: "benchmark", name: "基准测试", also: ["跑分", "benchmark", "评测集", "考试"], group: SCORE, is: "一套固定的题，所有型号都来考，按答对多少打分。", so: "先看考的是什么。题目离你的活越远，分数越没用。", note: "vote" },
  { id: "eci", name: "综合考试", also: ["ECI", "综合指数", "Epoch"], group: SCORE, is: "Epoch AI 把几十套公开考试的成绩合成的一个数，题越难、答对越多，分越高。", so: "拿来看大致在哪一档。差一两分，多半分不出高下。", note: "gap" },
  { id: "margin", name: "误差范围", also: ["置信区间", "confidence interval"], group: SCORE, is: "换一批人来投、换一批题来考，分数会晃动。晃动的大小就是误差。", so: "两款的误差碰在一起，就当它们一样好。", note: "code" },
  { id: "made-up", name: "编造", also: ["幻觉", "hallucination", "编造率", "胡说"], group: SCORE, is: "把不存在的事说得像真的一样。出处、数字、人名最容易编。", so: "给它材料，要求每一句标出处，再自己点开看。", note: "madeup" },
  { id: "contamination", name: "漏题", also: ["数据污染", "刷榜", "contamination"], group: SCORE, is: "考题早就出现在它学过的材料里，分数就虚高了。", so: "多看几种测试。只在一张榜上厉害的，先存疑。" },

  { id: "prompt", name: "提示词", also: ["prompt", "咒语"], group: USE, is: "你跟它说的话。", so: "说清给谁看、要多长、什么不能写，比背口诀管用。" },
  { id: "instructions", name: "自定义指令", also: ["系统提示词", "system prompt", "人设"], group: USE, is: "每次对话都自动带上的一段要求。", so: "把每次都要重说的写进去，比如“别用感叹号”“先给结论”。" },
  { id: "browsing", name: "联网搜索", also: ["联网", "web search"], group: USE, is: "回答之前先去网上查一遍，再把查到的写进来。", so: "打开以后也要点出处。它可能查到了，却读错了。" },
  { id: "deep-research", name: "深度研究", also: ["deep research", "研究报告"], group: USE, is: "自己查几十个网页，花几分钟到半小时写一份长报告。", so: "先让它列提纲给你看，方向对了再开始跑。" },
  { id: "knowledge-base", name: "知识库", also: ["RAG", "检索增强", "资料库"], group: USE, is: "把你的文件存起来，每次提问先从里面翻出相关的几段，再照着答。", so: "答错了先看它翻到的是哪几段，多半是没翻对。" },
  { id: "agent", name: "智能体", also: ["Agent", "AI 助理", "自动执行"], group: USE, is: "能自己拆步骤、点网页、跑程序，把一件事做完的 AI。", so: "先给不要紧的小活，发出去、付钱、删东西这几步留给自己点。", note: "code" },
  { id: "skill", name: "Skill", also: ["技能", "技能包"], group: USE, is: "把一件事的做法写成一份说明，AI 用到时自己翻出来照着做。", so: "同一件事说到第三遍，就该写成一份。" },
  { id: "artifact", name: "画布", also: ["Artifact", "Canvas", "边写边看"], group: USE, is: "聊天旁边多出来的一块，文章、网页、小工具直接在里面改。", so: "只改一段时，选中那一段再说，别让它整篇重写。" },

  { id: "api", name: "接口", also: ["API"], group: BUILD, is: "让程序直接调用模型的入口，按用量收费，和手机上的会员是两笔钱。", so: "只是自己聊天，用不着它。", note: "cost" },
  { id: "cache", name: "缓存价", also: ["缓存命中", "prompt caching"], group: BUILD, is: "同一段材料反复给它读，第二次起便宜很多。", so: "把不变的材料放最前面，会变的问题放最后。", note: "cost" },
  { id: "open-weights", name: "权重公开", also: ["开源模型", "开放权重", "open weights"], group: BUILD, is: "模型本体可以下载，装在自己的机器上跑。", so: "下载前看许可：有的不许商用，有的限制公司大小。", note: "open" },
  { id: "parameters", name: "参数量", also: ["7B", "35B", "B"], group: BUILD, is: "模型有多大。35B 就是 350 亿个参数，越大通常越强，也越吃显存。", so: "压到 4 比特时，每 10 亿个参数大约占半个 GB，先算装不装得下。", note: "open" },
  { id: "moe", name: "混合专家", also: ["MoE", "A3B"], group: BUILD, is: "模型很大，但每次只叫醒其中一小部分。A3B 的意思是每次只动用 30 亿个参数。", so: "跑得快，可整个还是要装进内存，别只看 A 后面的数。" },
  { id: "quantization", name: "量化", also: ["4bit", "int8", "quantization"], group: BUILD, is: "把模型里的数字存得粗一点，体积小了，聪明也会掉一点。", so: "自己装先从 4 比特试起，觉得笨了再换大的。" },
  { id: "fine-tune", name: "微调", also: ["fine-tuning", "训练自己的模型"], group: BUILD, is: "拿你的例子再教它一遍，让它固定成某种写法。", so: "先试试把例子写进提示词，多数时候就够了。" },
  { id: "distill", name: "蒸馏", also: ["distillation"], group: BUILD, is: "让小模型照着大模型的答案学，用小的价钱换来大的几分本事。", so: "很多又快又便宜的小号就是这么来的。" },
  { id: "temperature", name: "温度", also: ["temperature", "随机性"], group: BUILD, is: "回答有多放得开。低了稳，每次差不多；高了活，也更容易跑偏。", so: "抽数据、填表调低，想点子调高。" },
  { id: "mcp", name: "MCP", also: ["连接器", "工具调用"], group: BUILD, is: "一套通用的插口，让 AI 能接上你的日历、文件和别的软件。", so: "接之前看清它能读还是能改，先只给读的权限。" },

  { id: "text-to-image", name: "文生图、图生图", also: ["text to image", "image to image"], group: DRAW, is: "前一种照文字画，后一种照着一张图再画。", so: "想要固定的人和构图，先给参考图，比写一长串描述准。" },
  { id: "inpaint", name: "局部重绘", also: ["inpainting", "涂抹修改"], group: DRAW, is: "只改圈出来的那一块，别的地方不动。", so: "手指、文字画错了，圈起来单独改，别整张重来。" },
  { id: "first-last-frame", name: "首尾帧", also: ["首帧", "尾帧", "关键帧"], group: DRAW, is: "给出开头和结尾两张图，让它补出中间的动作。", so: "镜头要接得上，就把上一段的结尾当作下一段的开头。" },
  { id: "seed", name: "种子", also: ["seed", "随机种子"], group: DRAW, is: "决定这次画成什么样的一个编号。同样的描述加同样的种子，结果差不多。", so: "碰到喜欢的构图，把种子记下来再改描述。" },
];
