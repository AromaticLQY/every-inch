/**
 * 开源工具：能装在自己电脑或自己服务器上的。
 * 每一条的能力、配置和许可证，都是读项目自己的说明和许可证原文写的，READ 是读的那天。
 * 收藏数、最近一版和是否停更在 oss.data.ts，由 npm run data:oss 更新。
 */
export const READ = "2026-12-27";
/** easy：下载安装包或打开网页就能用。docker：要先装 Docker，再贴一段命令。command：要会用命令行。 */
export type OssLevel = "easy" | "docker" | "command";
/** no：说明里写着没有独立显卡也能跑，或者活不在本机算。yes：说明里写着要显卡。unsaid：没写清楚。 */
export type OssCard = "no" | "yes" | "unsaid";
/** stay：材料不出这台电脑。either：接本机模型就不出门，接网上的就出门。out：要接网上的模型。 */
export type OssData = "stay" | "either" | "out";
export interface OssTool {
  id: string; repo: string; name: string; group: string;
  /** 一句话说清干什么。 */ does: string;
  level: OssLevel; card: OssCard; data: OssData;
  /** 配置、怎么装，说明里写的。 */ needs: string;
  /** 用之前要知道的一件事。 */ watch: string;
  licence: string; /** 许可证里和拿去做生意有关的附加条件。 */ terms?: string;
  scenes: string[]; keywords: string;
}
export const OSS_GROUPS = [
  { id: "chat", title: "问和写", lead: "一个窗口接好多家模型，或者干脆在自己电脑上跑。" },
  { id: "read", title: "读和查", lead: "管资料、拆 PDF、翻译整份文件。" },
  { id: "voice", title: "听和说", lead: "录音转文字，文字念成声音。" },
  { id: "picture", title: "画和拍", lead: "出图、修图、拼短视频。多数要一块独立显卡。" },
  { id: "make", title: "做和学", lead: "做 PPT、排简历、写代码、搭自动流程。" },
] as const;

export const OSS: OssTool[] = [
  { id: "cherry-studio", repo: "CherryHQ/cherry-studio", name: "Cherry Studio", group: "chat", does: "一个窗口接好多家模型，也能把文件存成资料库来问。", level: "easy", card: "no", data: "either", needs: "Windows、苹果电脑和 Linux 都有安装包，手机版也有。", watch: "模型要自己去各家开账号、填密钥，用多少付多少。", licence: "AGPL-3.0", scenes: ["copy"], keywords: "客户端 多模型 聊天 密钥 api 知识库" },
  { id: "anything-llm", repo: "Mintplex-Labs/anything-llm", name: "AnythingLLM", group: "chat", does: "把一堆文件放进去问，答案带着出处。", level: "easy", card: "no", data: "either", needs: "有桌面版，自带跑模型的引擎，只有处理器也能跑。", watch: "默认会回传匿名的使用统计，在隐私设置里能关。", licence: "MIT", scenes: ["research", "contract"], keywords: "本地 知识库 文档 问答 隐私" },
  { id: "jan", repo: "janhq/jan", name: "Jan", group: "chat", does: "下载模型到本机，断网也能聊。", level: "easy", card: "no", data: "stay", needs: "苹果电脑跑 30 亿参数的模型要 8 GB 内存，70 亿的要 16 GB。", watch: "本机能跑的模型小，难题答不过网上的大模型。", licence: "Apache-2.0", scenes: ["contract"], keywords: "离线 本地 隐私 聊天" },
  { id: "ollama", repo: "ollama/ollama", name: "Ollama", group: "chat", does: "一行命令，把开源模型装到自己电脑上。", level: "command", card: "no", data: "either", needs: "模型越大越吃内存，先装最小的一款试。", watch: "单子里也有云端模型，选了那种，材料就会传出去。", licence: "MIT", scenes: [], keywords: "本地 部署 模型 离线 隐私" },
  { id: "open-webui", repo: "open-webui/open-webui", name: "Open WebUI", group: "chat", does: "给全家或小组搭一个共用的聊天网页，本机和网上的模型都能接。", level: "docker", card: "no", data: "either", needs: "用 Docker 或 Python 装在一台一直开着的机器上。", watch: "它只管聊天界面，模型另外接，常和 Ollama 一起用。", licence: "自定许可证", terms: "用的人超过 50 个，不能去掉它的名字和标志。", scenes: [], keywords: "网页 团队 家庭 自建 聊天" },

  { id: "zotero", repo: "zotero/zotero", name: "Zotero", group: "read", does: "收文献、管文献，写论文时自动排好引用。", level: "easy", card: "no", data: "stay", needs: "去官网下载安装包，免费。", watch: "AI 给的参考文献，先在这里存成一条真的，存不进来的多半是编的。", licence: "AGPL-3.0", scenes: ["research"], keywords: "文献 论文 引用 参考文献" },
  { id: "pdfmathtranslate", repo: "PDFMathTranslate/PDFMathTranslate", name: "PDFMathTranslate", group: "read", does: "整份 PDF 翻译，公式、图表和目录留在原处，还出一份对照版。", level: "easy", card: "no", data: "out", needs: "Windows 有压缩包，解开双击就能用；也有网页版。", watch: "默认走谷歌翻译，国内要在设置里换一家。保密的文件别用网页版。", licence: "AGPL-3.0", scenes: ["translate"], keywords: "翻译 pdf 论文 双语 排版 公式" },
  { id: "mineru", repo: "opendatalab/MinerU", name: "MinerU", group: "read", does: "把 PDF、扫描件和 Office 文件变成能编辑的文字和表格。", level: "command", card: "no", data: "stay", needs: "只有处理器也能跑，第一次用会下载模型。", watch: "表格里的数字抽几个对一遍，再拿去算。", licence: "Apache-2.0，加了条件", terms: "拿它给别人做线上服务，要写明用了它；月收入过 2000 万美元要另谈。", scenes: ["table", "contract"], keywords: "pdf 扫描 识别 ocr 图片转文字 表格 提取" },
  { id: "stirling-pdf", repo: "Stirling-Tools/Stirling-PDF", name: "Stirling PDF", group: "read", does: "合并、拆分、涂黑、签名、转格式，五十多样 PDF 的活放在一处。", level: "easy", card: "no", data: "stay", needs: "有桌面版，也能装在自己的服务器上。", watch: "把合同交给 AI 之前，先用它把姓名和证件号涂黑。", licence: "MIT", terms: "几个收费功能的文件夹另有许可证。", scenes: ["contract"], keywords: "pdf 合并 拆分 涂黑 脱敏 签名" },
  { id: "vane", repo: "ItzCrazyKns/Vane", name: "Vane", group: "read", does: "自己搭一个带出处的 AI 搜索。", level: "docker", card: "no", data: "either", needs: "用 Docker 装，模型接本机的或网上的都行。", watch: "搜索词还是会发给搜索引擎，只是不留在哪家 AI 的账号里。", licence: "MIT", scenes: ["research"], keywords: "搜索 联网 出处 perplexica" },
  { id: "ragflow", repo: "infiniflow/ragflow", name: "RAGFlow", group: "read", does: "给公司的资料搭一个能问的库，答案指回原文那一段。", level: "docker", card: "no", data: "either", needs: "建议 4 核、16 GB 内存、50 GB 硬盘起步。", watch: "资料切得好不好，决定答得准不准，它让你看着改。", licence: "Apache-2.0", scenes: ["research"], keywords: "知识库 企业 文档 问答 rag" },

  { id: "buzz", repo: "chidiwilliams/buzz", name: "Buzz", group: "voice", does: "录音和视频转成文字，不联网，能分出谁在说。", level: "easy", card: "no", data: "stay", needs: "Windows 和苹果电脑有安装包，集成显卡也能加速。", watch: "安装包没有签名，Windows 会拦一下，要点“仍要运行”。", licence: "MIT", scenes: ["meeting"], keywords: "录音 转文字 字幕 会议 离线 whisper" },
  { id: "funasr", repo: "modelscope/FunASR", name: "FunASR", group: "voice", does: "录音转文字的工具箱，中文模型多，带时间，能分出谁在说。", level: "command", card: "no", data: "stay", needs: "用 Python 装，处理器和显卡都有现成做法。", watch: "它只标“说话人 0、1、2”，名字要你自己对上。", licence: "MIT", terms: "工具和模型是两份许可证，商用前看模型那一份。", scenes: ["meeting"], keywords: "录音 转文字 语音识别 中文 会议" },
  { id: "gpt-sovits", repo: "bilibili/GPT-SoVITS", name: "GPT-SoVITS", group: "voice", does: "给它一分钟录音，就能用那个声音念稿子。", level: "easy", card: "no", data: "stay", needs: "Windows 有整合包，双击就能开；没有显卡也能跑，会慢。", watch: "只用自己的声音，或者对方点了头的。发出去要标明是合成的。", licence: "MIT", scenes: ["video"], keywords: "配音 克隆 声音 语音合成 旁白" },
  { id: "cosyvoice", repo: "QwenAudio/CosyVoice", name: "CosyVoice", group: "voice", does: "把文字念出来，会九种语言和十八种以上的方言口音。", level: "command", card: "unsaid", data: "stay", needs: "用 Python 装，说明里没写最低配置。", watch: "同一句多生成几遍，挑念对多音字的那条。", licence: "Apache-2.0", scenes: ["video"], keywords: "配音 方言 粤语 四川话 语音合成 朗读" },

  { id: "comfyui", repo: "Comfy-Org/ComfyUI", name: "ComfyUI", group: "picture", does: "把出图、出视频的每一步连成流程，哪一步不满意就换哪一步。", level: "easy", card: "yes", data: "stay", needs: "有桌面版。说明里写最低 4 GB 显存加 8 GB 内存。", watch: "工具免费商用，里面下载的模型各有各的许可证。", licence: "GPL-3.0", scenes: ["feeling", "poster", "video"], keywords: "画图 出图 工作流 节点 stable diffusion flux" },
  { id: "invokeai", repo: "invoke-ai/InvokeAI", name: "InvokeAI", group: "picture", does: "在一张分层的画布上出图、改图，像用修图软件。", level: "easy", card: "yes", data: "stay", needs: "有安装器。按模型不同，多数要 8 到 24 GB 显存。", watch: "它的模型表写明了哪些不能商用，下载前先看那一列。", licence: "Apache-2.0", scenes: ["poster"], keywords: "画图 出图 修图 画布 图层" },
  { id: "upscayl", repo: "upscayl/upscayl", name: "Upscayl", group: "picture", does: "把小图放大，糊的变清楚。", level: "easy", card: "yes", data: "stay", needs: "要一块支持 Vulkan 的显卡，多数集成显卡不行。", watch: "多出来的细节是它猜的，证件和单据别拿它修。", licence: "AGPL-3.0", scenes: ["poster"], keywords: "放大 高清 修图 模糊 老照片" },
  { id: "rembg", repo: "danielgatis/rembg", name: "Rembg", group: "picture", does: "一行命令抠掉背景，适合一批商品图一起做。", level: "command", card: "no", data: "stay", needs: "用 Python 装，处理器就能跑。", watch: "头发丝和玻璃杯最容易抠坏，出完挑一遍。", licence: "MIT", scenes: ["poster"], keywords: "抠图 去背景 商品图 批量" },
  { id: "moneyprinterturbo", repo: "harry0703/MoneyPrinterTurbo", name: "MoneyPrinterTurbo", group: "picture", does: "给一个主题，写稿、配素材、配字幕，拼成一条短视频。", level: "easy", card: "no", data: "out", needs: "Windows 有压缩包，解开就能用，独立显卡可有可无。", watch: "素材来自免费图库，容易和别人撞。换成自己拍的更好。", licence: "MIT", scenes: ["video"], keywords: "短视频 自动 批量 字幕 配音 素材" },
  { id: "wan", repo: "Wan-Video/Wan2.2", name: "通义万相 Wan2.2", group: "picture", does: "在自己机器上出视频，文字和图片都能当开头。", level: "command", card: "yes", data: "stay", needs: "最小的一款也要 24 GB 显存，大的按 80 GB 写的。", watch: "万相的网页版早就换了更新的型号，本机这版要旧一些。", licence: "Apache-2.0", scenes: ["video"], keywords: "视频 生成 本地 阿里 万相" },

  { id: "presenton", repo: "presenton/presenton", name: "Presenton", group: "make", does: "一句话或一份材料出 PPT，导出的每一页都能接着改。", level: "easy", card: "no", data: "either", needs: "有桌面版，模型接 Ollama 或者填网上的密钥。", watch: "能用你自己的 PPT 当模板，公司有模板的先传上去。", licence: "Apache-2.0", scenes: ["deck"], keywords: "ppt 演示 幻灯片 模板 汇报" },
  { id: "reactive-resume", repo: "reactive-resume/reactive-resume", name: "Reactive Resume", group: "make", does: "免费排简历，能对着招聘要求查漏了哪些词。", level: "easy", card: "no", data: "either", needs: "打开网页注册就能用，也能装在自己的服务器上。", watch: "界面和模板按英文简历做的，投国内先看看排版合不合。", licence: "MIT", scenes: ["resume"], keywords: "简历 求职 模板 ats 排版" },
  { id: "excalidraw", repo: "excalidraw/excalidraw", name: "Excalidraw", group: "make", does: "手绘风的白板，也能把一段文字变成图。", level: "easy", card: "no", data: "either", needs: "打开网页就能画，断网也行。", watch: "画完存一份文件，清了浏览器就没了。", licence: "MIT", scenes: ["deck", "feeling"], keywords: "白板 流程图 手绘 示意图 画图" },
  { id: "cline", repo: "cline/cline", name: "Cline", group: "make", does: "在编辑器里替你改代码，先给你看打算怎么改，再动手。", level: "easy", card: "no", data: "either", needs: "装成 VS Code 插件，或者用它的桌面版。", watch: "接哪家模型自己定，费用按用量走，先设一个上限。", licence: "Apache-2.0", scenes: ["code"], keywords: "编程 写代码 vscode 插件 智能体" },
  { id: "opencode", repo: "anomalyco/opencode", name: "OpenCode", group: "make", does: "在终端里改整个项目的代码，不绑定哪家模型。", level: "command", card: "no", data: "either", needs: "一行命令装好；桌面版还在测试。", watch: "让它动手之前先存一版，改坏了能退回去。", licence: "MIT", scenes: ["code"], keywords: "编程 写代码 终端 命令行 智能体" },
  { id: "dify", repo: "langgenius/dify", name: "Dify", group: "make", does: "像画流程图一样搭一个 AI 小应用，做好就能发布成网页。", level: "docker", card: "no", data: "either", needs: "2 核、4 GB 内存起步，要 Docker。", watch: "先用它的网页版试一个小流程，用得上再自己装。", licence: "Apache-2.0，加了条件", terms: "不能拿它开给很多家公司用的平台，界面上的标志要留着。", scenes: ["code"], keywords: "应用 工作流 智能体 搭建 低代码 扣子" },
  { id: "n8n", repo: "n8n-io/n8n", name: "n8n", group: "make", does: "把一千多种软件串起来，到点自动跑。", level: "docker", card: "no", data: "either", needs: "一段 Docker 命令，或者用它的网页版。", watch: "先挑一件每周都做的小事来自动，跑顺了再加。", licence: "自定许可证", terms: "严格说不算开源：自己公司内部用可以，拿去当服务卖不行。", scenes: ["code"], keywords: "自动化 流程 定时 连接 zapier" },
  { id: "deeptutor", repo: "HKUDS/DeepTutor", name: "DeepTutor", group: "make", does: "按你给的教材讲题、出题，记下哪里还没学会。", level: "easy", card: "no", data: "either", needs: "有桌面版，还在预览；也能用 Python 装。", watch: "桌面版没有签名，Windows 会拦一下。讲错的地方要大人把关。", licence: "Apache-2.0", scenes: ["homework"], keywords: "学习 教材 辅导 出题 作业" },
];
/** 第一次装，从这几种情况里认一种。scene 只管那一块的颜色。 */
export const OSS_FIRST = [
  { when: "材料不能传出去", tool: "anything-llm", scene: "contract", because: "用它自带的引擎，模型和文件都留在这台电脑上，没有显卡也能跑。" },
  { when: "录音不能上传", tool: "buzz", scene: "meeting", because: "在本机转成文字，能分出谁在说。" },
  { when: "好几家模型来回切", tool: "cherry-studio", scene: "copy", because: "一个窗口接全，记录也在自己电脑上。" },
  { when: "有一块好显卡，想认真出图", tool: "comfyui", scene: "poster", because: "每一步都能换，出图、出视频是同一套。" },
];
