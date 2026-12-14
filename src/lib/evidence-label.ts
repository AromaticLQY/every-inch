/** 今年的只写月份；往年的要带上年份，免得旧测评看着像新的。 */
export const monthOf = (value: string | null, year = new Date().getFullYear()) => !value ? "没写日期" : `${value.startsWith(`${year}-`) ? "" : `${value.slice(0, 4)} 年 `}${Number(value.slice(5, 7))} 月`;
export const shortName = (name: string) => name.split("：")[0];
