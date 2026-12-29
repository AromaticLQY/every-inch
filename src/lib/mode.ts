/** 一份代码出两种站。平时带服务器，有账号和后台；静态版整站打成文件，放哪儿都能开，不用装东西。打包时就定死，见 next.config.ts。 */
export const STATIC = process.env.NEXT_PUBLIC_STATIC === "1";
/** 网站不在域名根上的时候，前面多出来的那一截，比如 /every-inch。 */
export const BASE = process.env.NEXT_PUBLIC_BASE ?? "";
/** 站内地址补上那一截。Link 和 router 自己会补，手写的 <a>、fetch 和改地址栏要用它。 */
export const inSite = (path: string) => path.startsWith("/") ? BASE + path : path;
/** 地址里带的条件。静态版打包时还不知道，先当没有，到了浏览器里再读。 */
export const queryOf = <T extends object>(query: Promise<T>): Promise<Partial<T>> => STATIC ? Promise.resolve({}) : query;
