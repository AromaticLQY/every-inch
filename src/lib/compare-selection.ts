import type { Candidate, EvaluationSuite } from "./domain.ts";

export interface CompareSelectionInput {
  products?: string | string[];
  submitted?: boolean;
  protocol?: string;
}

export function compareSelectionCountIssue(count: number): string | null {
  return count < 2 || count > 4
    ? "请选择同一协议下的 2–4 个不同对象。"
    : null;
}

/** A URL can select candidates, but cannot broaden the frozen protocol. */
export function resolveCompareSelection(
  suite: EvaluationSuite,
  input: CompareSelectionInput,
): { ids: string[]; selected: Candidate[]; error: string | null } {
  const provided = input.products !== undefined || input.submitted;
  const values = (
    Array.isArray(input.products)
      ? input.products
      : input.products
        ? [input.products]
        : []
  )
    .flatMap((value) => value.split(","))
    .map((value) => value.trim())
    .filter(Boolean);
  const requested = provided
    ? values
    : suite.candidates.slice(0, 2).map((candidate) => candidate.id);
  const ids = [
    ...new Set(
      requested.map(
        (id) =>
          suite.candidates.find((candidate) => candidate.id === id)?.id ??
          suite.candidates.find((candidate) => candidate.productId === id)?.id ??
          id,
      ),
    ),
  ];
  const selected = suite.candidates.filter((candidate) =>
    ids.includes(candidate.id),
  );
  if (input.protocol && input.protocol !== String(suite.version)) {
    return {
      ids,
      selected,
      error: "协议版本已变化。请核对当前版本，再重新选择。",
    };
  }
  if (ids.some((id) => !suite.candidates.some((candidate) => candidate.id === id))) {
    return {
      ids,
      selected,
      error: "选择中有不属于这一协议的对象，不能混合比较。",
    };
  }
  return {
    ids,
    selected,
    error: compareSelectionCountIssue(selected.length),
  };
}
