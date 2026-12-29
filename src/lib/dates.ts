/** 数据取到哪一年，换数据时跨了年就改这里，有测试盯着。
 * 不看访客电脑上的钟：过了元旦，服务器先写好的字会和浏览器算出来的对不上，页面要整块重画。 */
export const YEAR = "2026";
/** 这一年的不写年份；别的年份写全，免得旧的看着像新的。 */
const yearOf = (date: string, year: string) => date.startsWith(`${year}-`) ? "" : `${date.slice(0, 4)} 年 `;
export const dateText = (date: string, year = YEAR) => `${yearOf(date, year)}${Number(date.slice(5, 7))} 月 ${Number(date.slice(8, 10))} 日`;
export const monthOf = (date: string | null, year = YEAR) => date ? `${yearOf(date, year)}${Number(date.slice(5, 7))} 月` : "没写日期";
/** 每次都带年份。 */
export const monthText = (date: string) => `${date.slice(0, 4)} 年 ${Number(date.slice(5, 7))} 月`;
