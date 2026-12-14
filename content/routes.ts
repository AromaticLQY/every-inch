/** 使用路线：给不知道先点哪里的人一个顺序。每条三步，每步对应一篇现成的方法。 */
export interface RouteStep { methodId: string; when: string; get: string; }
export interface Route { id: string; title: string; who: string; promise: string; steps: RouteStep[]; stop: string; tone: string; }
export const ROUTES: Route[] = [
  { id: "start", title: "第一次用 AI 干活", who: "会聊天，但没拿它交过一份正式的活", promise: "三次练手，学会看出它在编", tone: "meeting-actions",
    steps: [
      { methodId: "meeting-actions", when: "第一次，15 分钟", get: "知道它会随手编一个人名" },
      { methodId: "channel-copy", when: "第二次，20 分钟", get: "知道没写清楚的地方，它会自己补" },
      { methodId: "cited-brief", when: "第三次，25 分钟", get: "学会跟它要出处" },
    ], stop: "三次做完还是要从头重写，说明这类活暂时不适合交给它，换一件事再试。" },
  { id: "freelance", title: "想接一单小活", who: "会写、会整理、会做表，想换成收入", promise: "先做出一份能拿给别人看的小样", tone: "interview-proposal",
    steps: [
      { methodId: "product-listing", when: "先备样品", get: "一份商品上架资料，用自己的东西练" },
      { methodId: "interview-proposal", when: "见到客户当天", get: "一页提案，写清做什么、不做什么" },
      { methodId: "product-compare", when: "交付前", get: "把数字核一遍，客户最怕规格错" },
    ], stop: "对方要你保证销量或排名，这单别接。你能保证的只有内容没写错。" },
  { id: "build", title: "做产品、带团队", who: "AI 产品经理、创业者、小老板", promise: "先验证有没有人要，再决定做不做", tone: "data-brief",
    steps: [
      { methodId: "interview-proposal", when: "第一周", get: "聊三个人，分清他说的和你猜的" },
      { methodId: "data-brief", when: "第二周", get: "用两期真实数字，判断该不该继续" },
      { methodId: "study-tutorial", when: "决定做以后", get: "把做法写成教程，别只有你会" },
    ], stop: "聊完三个人，没人愿意拿自己的真材料来试，就先别写代码。" },
];
