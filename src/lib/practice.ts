/** 跟做台的内容合同：每篇方法要放什么材料、红笔查什么、机器查不出什么。 */
import type { RedpenRule } from "./redpen.ts";
export interface PracticeField { id: string; label: string; hint: string; sample: string; rows: number; prefix?: string; /** 做考题时填进这一格的话；不写就是“见下面的材料”。 */ exam?: string; }
export interface Practice {
  methodId: string;
  /** 与提示词里的 {{占位}} 按顺序一一对应。最后一个字段是主材料，考题会填进这里。 */
  fields: PracticeField[];
  rules: RedpenRule[];
  /** 故意写错的演示答案，只用来练红笔；不是任何产品的真实输出。 */
  flawed: string;
  /** 规则查不出、必须人来判断的事。 */
  human: string[];
  /** 这件事 AI 最常骗人的地方，一句话。 */
  trap: string;
}
