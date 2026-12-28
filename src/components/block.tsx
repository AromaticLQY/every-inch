import type { CSSProperties } from "react";
import { radiusOf, SHAPES } from "@/lib/shapes";

/** 这件事的形状。大小由外面的 --u 定。 */
export const shapeStyle = (scene: string): CSSProperties => { const shape = SHAPES[scene]; return { "--w": shape.w, "--h": shape.h, "--r": radiusOf(shape) } as CSSProperties; };
/** 只有形状、没有字的小积木，当记号用。旁边永远跟着名字，所以对读屏隐藏。 */
export function Chip({ scene, size = 16 }: { scene: string; size?: number }) { return <i className="chip" data-scene={scene} aria-hidden="true" style={{ ...shapeStyle(scene), "--u": `${size}px` } as CSSProperties} />; }
