/** 从地址里取条件。同一个名字写了几遍的全给，挑哪个由要的人定。 */
export type Ask = (key: string) => string[];
export const askOf = (raw: Record<string, string | string[] | undefined>): Ask => key => Object.hasOwn(raw, key) ? [raw[key] ?? []].flat() : [];
export const askIn = (query: URLSearchParams): Ask => key => query.getAll(key);
