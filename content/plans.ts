/** 月付和年付都核到价的几档会员。数字和 catalog.ts 里各家的价格说明是同一次核的，改一处要改两处，tests/steady.test.ts 会对。 */
export interface Plan { product: string; plan: string; month: number; year: number; unit: "元" | "美元"; }
export const PLANS: Plan[] = [
  { product: "豆包", plan: "标准", month: 68, year: 688, unit: "元" },
  { product: "智谱清言", plan: "会员", month: 79, year: 859, unit: "元" },
  { product: "Kimi", plan: "Plus", month: 19, year: 180, unit: "美元" },
  { product: "Midjourney", plan: "最低一档", month: 10, year: 96, unit: "美元" },
  { product: "Gamma", plan: "Plus", month: 12, year: 108, unit: "美元" },
  { product: "百度文库", plan: "会员", month: 39, year: 138, unit: "元" },
];
