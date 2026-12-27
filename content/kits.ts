/** 动手之前先看的一张卡，和每个角色该找谁。“找谁”不写死，按 ability 那一项盲测当天的名次算出来。 */
export interface Role { job: string; /** 要的是哪种本事。 */ needs: string; /** 对应盲测里的哪一项；没有对得上的就不写。 */ ability?: string; /** 没有盲测可看时，直接写给谁。 */ who?: string; }
export interface Kit { fit: string; skip: string; ready: string; result: string; roles: Role[]; }
export const KITS: Record<string, Kit> = {
  deck: {
    fit: "材料已经有了，要讲给老板或客户听，缺的是时间。", skip: "材料还没有，指望它替你想结论。", ready: "会议记录或数据表，听的人是谁，给你几分钟。", result: "一份只念标题就能讲完的 PPT，图表还能改。",
    roles: [
      { job: "定大纲、挑错", needs: "看得懂生意，敢说哪里不对", ability: "business" },
      { job: "读一大堆材料", needs: "长文件不漏、不串行", ability: "document" },
      { job: "排成页面", needs: "套得上模板，导得出能改的文件", who: "上面选出来的那一款。大模型盲测不考排版，这一项看单篇测评" },
    ],
  },
  table: {
    fit: "表已经有了，要从里面看出点什么，还要说给别人听。", skip: "几个系统的表还没对齐，口径各说各的。", ready: "一张收拾干净的表，自己先记下行数和合计。", result: "一句结论，一张图，一条能指给别人看的公式。",
    roles: [
      { job: "把活一口气干完", needs: "自己打开文件、写公式、出结果", ability: "work" },
      { job: "看懂数字背后的事", needs: "懂经营和财务", ability: "business" },
      { job: "挑错", needs: "重新读一遍原表，不跟着前一个走", ability: "document" },
    ],
  },
  copy: {
    fit: "有真事可写，卡在怎么开头、怎么说得顺。", skip: "东西自己都没用过，想让它替你编体验。", ready: "一个数字、一个声音、一句别人说过的原话。", result: "一篇念出声不绊嘴的文案，每句都指得回真事。",
    roles: [
      { job: "出方向、写初稿", needs: "写得像人话，会换角度", ability: "writing" },
      { job: "找假话", needs: "中文读得细，分得清材料里有没有", ability: "chinese" },
      { job: "最后一遍", needs: "知道你平时怎么说话", who: "你自己。这一步没人能替" },
    ],
  },
  research: {
    fit: "要写进报告，或者拿去说服别人，得交出处。", skip: "只想弄懂一个词。普通搜索问一次更快。", ready: "你要决定的那件事，一句话写下来。", result: "一页结论，每条都带能点开的出处，分得清查到的和猜的。",
    roles: [
      { job: "列问题", needs: "把大问题拆小", ability: "chinese" },
      { job: "上网查", needs: "找得到，引得准", ability: "search" },
      { job: "读你手里的资料", needs: "只说文件里有的", ability: "document" },
    ],
  },
  feeling: {
    fit: "心里有个画面或者一阵感觉，想让别人也看见。", skip: "只想要一张好看的图。直接出图更快。", ready: "一个你在场的瞬间，和手机里那天的照片。", result: "一张感觉卡，一张像它的图，九条能拿去试的内容。",
    roles: [
      { job: "采访你", needs: "会追问，不替你抒情", ability: "writing" },
      { job: "画出来", needs: "照着描述画，不自己加戏", ability: "image" },
      { job: "一张张改像", needs: "只动要改的地方", ability: "edit" },
      { job: "让它动起来", needs: "动作自然，画面不散", ability: "video" },
    ],
  },
  code: {
    fit: "心里有个小工具的样子，自己用，或者给三五个人用。", skip: "要登录、收款、存别人的资料。那是一个团队的活。", ready: "把现在怎么做的，写成三五句话。", result: "一个双击就能打开的网页，和一张它自己查出来的毛病清单。",
    roles: [
      { job: "做出能点的第一版", needs: "一句话就做得像样", ability: "webdev" },
      { job: "把用法问清楚", needs: "听得懂中文，会追问", ability: "chinese" },
      { job: "查漏洞、挑错", needs: "没写过这份代码，才看得出毛病", who: "换另一家。同一款查自己写的，容易放过去" },
    ],
  },
  poster: {
    fit: "要说的事只有一件，要的是一张能用的图。", skip: "品牌标志、包装定稿。那要请设计师。", ready: "一句最大的字、必须写上的信息、一张实拍照片。", result: "一张没有错字的图，字和画面分开放，下次还能改。",
    roles: [
      { job: "画出画面", needs: "照着描述画，不自己加东西", ability: "poster" },
      { job: "只改一处", needs: "别的地方一点不动", ability: "edit" },
      { job: "放字", needs: "一个字都不能错", who: "Canva 或 PPT，字自己打" },
    ],
  },
  video: {
    fit: "十几秒到一分钟，讲一件小事。", skip: "要连着拍几集、人物不能变样。现在还很费劲。", ready: "一句想让人记住的话，两三张真照片。", result: "一条剪好的短片，附分镜，哪个镜头不行就换哪个。",
    roles: [
      { job: "写分镜", needs: "会讲故事，话短", ability: "writing" },
      { job: "出人物图、场景图", needs: "画得准，好拿来垫底", ability: "image" },
      { job: "让画面动起来", needs: "动作自然，手不变形", ability: "video" },
      { job: "剪到一起", needs: "知道哪里该停", who: "你自己，用剪映这类剪辑软件" },
    ],
  },
  meeting: {
    fit: "会开完了，要有人记得谁答应了什么。", skip: "要当证据用的谈话。那要完整留档，别只留整理稿。", ready: "大家都同意录音，一张参会的人名单。", result: "一张待办表，每条附着原话，本人点过头。",
    roles: [
      { job: "把录音转成字", needs: "听得清，分得开是谁在说", who: "通义听悟、飞书妙记，或者自己电脑上的 FunASR。大模型盲测不考听录音" },
      { job: "分出定了的和随口说的", needs: "中文读得细", ability: "chinese" },
      { job: "两小时的长稿", needs: "读到最后一段也不漏", ability: "document" },
    ],
  },
  contract: {
    fit: "几页到几十页的合同，想先弄明白自己答应了什么。", skip: "已经有纠纷，要打官司。直接找律师。", ready: "抹掉名字和数字的电子版，写好你是哪一方。", result: "一张大白话对照表，一份签字前要问清楚的问题。",
    roles: [
      { job: "一条一条讲明白", needs: "长文件不漏，说一条抄一条原文", ability: "document" },
      { job: "找对你不利的", needs: "懂生意，知道钱会在哪里漏", ability: "business" },
      { job: "拿主意", needs: "对你负责", who: "你自己。金额大的，找律师" },
    ],
  },
  translate: {
    fit: "资料、说明书、邮件，要看懂或者发出去。", skip: "诗、合同正本、要盖章的证件。", ready: "能复制出字的原文，一张写着固定叫法的词表。", result: "一段对一段的译文，拿不准的地方都标了出来。",
    roles: [
      { job: "定词表、翻正文", needs: "中文通顺，词前后一致", ability: "chinese" },
      { job: "对着原文挑错", needs: "长文件不漏句", ability: "document" },
      { job: "最后读一遍", needs: "知道谁会看", who: "你自己，最好再请一位懂行的人" },
    ],
  },
  resume: {
    fit: "做过事，说不出来，或者说得太平。", skip: "想让它替你编一段经历。", ready: "招聘要求原文，和你做过的五件具体的事。", result: "一页纸，每一句你都能讲满一分钟。",
    roles: [
      { job: "采访你、写初稿", needs: "会追问，写得像人话", ability: "writing" },
      { job: "对着要求挑错", needs: "中文读得细，看得出套话", ability: "chinese" },
      { job: "定稿", needs: "知道哪句是真的", who: "你自己" },
    ],
  },
  homework: {
    fit: "孩子卡住了，你一时也想不起来怎么讲。", skip: "赶时间，只想要个答案交差。", ready: "题目的照片，和孩子自己写的过程。", result: "孩子自己想出来的下一步，和一张这周该练什么的条子。",
    roles: [
      { job: "拍题、讲思路", needs: "看得清题，忍得住不说答案", who: "上面选出来的那一款。拍题这一项的盲测，就在上面一节" },
      { job: "讲成孩子听得懂的话", needs: "中文讲得明白，打得出比方", ability: "chinese" },
      { job: "听孩子讲一遍", needs: "有耐心", who: "你。这一步 AI 替不了" },
    ],
  },
};

/** 十一个方法各要什么本事。第一条是主活，页头“先试谁”从它算。 */
export interface MethodKit { roles: Role[]; /** 盲测没考到的，直说。 */ gap: string; /** 场景里说得更细的几种情况：哪个场景、哪一条。 */ cases?: [scene: string, condition: string][]; }
export const METHOD_KITS: Record<string, MethodKit> = {
  "channel-copy": {
    roles: [
      { job: "写出三份", needs: "同一件事，换着口气说", ability: "writing" },
      { job: "照着事实挑错", needs: "中文读得细，看得出哪句没依据", ability: "chinese" },
    ],
    gap: "写东西那一项，各国语言混着考，没单独考中文文案。哪份最像你，得自己读出声。", cases: [["copy", "social"], ["copy", "long"]],
  },
  "cited-brief": {
    roles: [
      { job: "对资料、写简报", needs: "长文件不漏，只说里面有的", ability: "document" },
      { job: "再查一遍编号", needs: "换一家重读，不跟着前一个走", ability: "chinese" },
    ],
    gap: "读文件那一项，上榜的国产模型很少，没上榜不等于不行。", cases: [["research", "mine"], ["research", "links"]],
  },
  "interview-proposal": {
    roles: [
      { job: "挑出客户要什么", needs: "听得懂中文口语，分得清说定的和随口说的", ability: "chinese" },
      { job: "写成一页提案", needs: "懂生意，知道范围怎么划", ability: "business" },
    ],
    gap: "没有哪项盲测专门考访谈。有没有替客户多答应什么，只能你对着原话查。",
  },
  "product-listing": {
    roles: [
      { job: "写标题和卖点", needs: "话短，不夸大", ability: "writing" },
      { job: "给商品图换背景", needs: "只动背景，不动商品", ability: "edit" },
      { job: "把字放上图", needs: "一个字都不能错", who: "Canva 或 Adobe Express 的模板。字自己贴，别让 AI 画" },
    ],
    gap: "改图那一项什么图都有，没单独考商品图。改完对着实物，看颜色、接口和比例变没变。",
  },
  "product-compare": {
    roles: [
      { job: "从资料里填表", needs: "读得全，编号一个字符都不改", ability: "document" },
      { job: "核对换算", needs: "看清乘的是 10 还是 1000", who: "你自己，或者表格里的公式。让同一个 AI 查自己，容易放过去" },
    ],
    gap: "没有哪项盲测专门考填表和换算。先拿三个商品试，全对了再往里加。", cases: [["table", "live"]],
  },
  "study-kit": {
    roles: [
      { job: "讲解、出题", needs: "中文讲得明白，打得出比方", ability: "chinese" },
      { job: "把题再做一遍", needs: "没看过答案，才查得出错", who: "你自己先做。再把题单独发给另一家，看答案一不一样" },
    ],
    gap: "没有哪项盲测专门考出题。题出得好不好，找个新手试一次就知道。",
  },
  "study-tutorial": {
    roles: [
      { job: "改成新手看得懂的话", needs: "会改稿，一步只说一个动作", ability: "writing" },
      { job: "找漏掉的步骤", needs: "中文读得细，会追问“然后呢”", ability: "chinese" },
      { job: "照着走一遍", needs: "真的没做过", who: "一个没做过这件事的人。这一步 AI 替不了" },
    ],
    gap: "写东西那一项考的是故事、文案和改稿，没单独考教程。",
  },
  "bookmark-kit": {
    roles: [
      { job: "按用途分组", needs: "读得懂你要拿来干什么", ability: "chinese" },
      { job: "补几条相反的说法", needs: "会上网查，链接是真的", ability: "search" },
    ],
    gap: "中文问答那一项什么都问，没单独考整理。网址有没有编，点开才知道。", cases: [["research", "mine"]],
  },
  "meeting-actions": {
    roles: [
      { job: "记录不长，直接粘贴", needs: "分得清定了的和随口说的", ability: "chinese" },
      { job: "开了两小时，传文件", needs: "读到最后一段也不漏", ability: "document" },
      { job: "确认", needs: "本人点头才算数", who: "会上被点到名的人" },
    ],
    gap: "没有哪项盲测专门考会议记录。人名和日期，自己对一遍。",
  },
  "csv-clean": {
    roles: [
      { job: "去重，交出干净的表", needs: "能自己处理文件，别的格子不动", ability: "work" },
      { job: "数据不能外传时", needs: "在自己电脑上就能跑", who: "本站的 Python 配方，或者 LibreOffice 的筛选" },
      { job: "对账", needs: "行数和合计都对得上", who: "上面跟做台里的红笔" },
    ],
    gap: "办公任务那一项什么活都有，没单独考去重。合计对得上，才算做对。", cases: [["table", "private"], ["table", "monthly"]],
  },
  "data-brief": {
    roles: [
      { job: "讲清这些数说明什么", needs: "懂经营，好消息坏消息都说", ability: "business" },
      { job: "挑出说过头的话", needs: "中文读得细，看得出哪句没依据", ability: "chinese" },
      { job: "配一张图", needs: "柱子从 0 开始画", who: "表格软件自带的柱形图，数最准。要示意图再用 Napkin" },
    ],
    gap: "商业和财务那一项考的是回答，没让它真的去算一张表。百分比自己按一遍。", cases: [["table", "report"], ["table", "live"]],
  },
};
