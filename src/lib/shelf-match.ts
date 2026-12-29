/** 一格的意思：可以、不行、没写清楚。没写清楚的不当成可以。 */
export type Mark = "yes" | "no" | "unsaid";
export interface ShelfCell { mark: Mark; say: string; }
export interface ShelfLine { name: string; href: string; /** 有没有别人测过。 */ tested: boolean; sell: ShelfCell; free: ShelfCell; data: ShelfCell; }
export const WANTS = [["sell", "要交给客户用"], ["free", "先不花钱"], ["data", "材料不能拿去训练"]] as const;
export type Want = (typeof WANTS)[number][0];
/** 几个条件都写明可以，才算合适。 */
export const fits = (line: ShelfLine, wants: Want[]): boolean => wants.every(want => line[want].mark === "yes");
/** 合适的排前面，里头的先后不动。 */
export const sortShelf = (lines: ShelfLine[], wants: Want[]): ShelfLine[] => [...lines.filter(line => fits(line, wants)), ...lines.filter(line => !fits(line, wants))];
/** 一款都不剩的时候，去掉哪一条就有。 */
export const loosen = (lines: ShelfLine[], wants: Want[]): { want: Want; count: number }[] => wants.map(want => ({ want, count: lines.filter(line => fits(line, wants.filter(item => item !== want))).length })).filter(item => item.count > 0);
