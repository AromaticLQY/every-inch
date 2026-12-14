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
};
