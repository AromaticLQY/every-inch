import type { CSSProperties } from "react";
import { fromOf, lookOf } from "@/lib/tools";

/** 工具的首字方块。旁边永远跟着全名，所以对读屏隐藏。 */
export function ToolMark({ name, size = 24 }: { name: string; size?: number }) {
  const { mark } = lookOf(name);
  return <i className="mark" aria-hidden="true" data-from={fromOf(name)} style={{ "--s": `${size}px` } as CSSProperties} data-long={[...mark].length > 1 || undefined}>{mark}</i>;
}
