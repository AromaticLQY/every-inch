/** 价钱先说一句最要紧的：免不免费，或者最便宜那档多少。括号里的逗号不算断句。 */
export function priceLead(text: string): string {
  const first = text.split("。")[0];
  if ([...first].length <= 20) return first;
  let depth = 0;
  for (let i = 0; i < first.length; i++) { if (first[i] === "（") depth++; else if (first[i] === "）") depth--; else if (first[i] === "，" && !depth && i > 3) return first.slice(0, i); }
  return first;
}
