const startsLatin = (text: string) => /^[A-Za-z0-9]/.test(text), endsLatin = (text: string) => /[A-Za-z0-9]$/.test(text);
/** 中文和英文挨着时空一格。 */
export const glue = (...parts: string[]) => parts.filter(Boolean).reduce((text, part) => text + (text && ((endsLatin(text) && /^[一-鿿]/.test(part)) || (/[一-鿿]$/.test(text) && startsLatin(part))) ? " " : "") + part, "");
/** 名字里自带“和”的（海报和商品图），全用顿号隔开，免得读串。 */
export const joinNames = (names: string[]) => names.some(name => name.includes("和")) ? names.join("、") : names.length < 2 ? names.join("") : glue(names.slice(0, -1).join("、"), "和", names[names.length - 1]);
const DIGITS = "零一二三四五六七八九";
/** 一百以内的数写成汉字：12 写成“十二”。 */
export const hanzi = (count: number) => count < 10 ? DIGITS[count] : `${count >= 20 ? DIGITS[Math.floor(count / 10)] : ""}十${count % 10 ? DIGITS[count % 10] : ""}`;
