"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

type Chosen = { name: string | null; set: (name: string | null) => void };
const Context = createContext<Chosen | null>(null);

/** 场景页里，上面换了情况，下面“出初稿”那一步交给谁也跟着换。 */
export function ChosenProvider({ first, children }: { first: string | null; children: ReactNode }) {
  const [name, set] = useState(first), value = useMemo(() => ({ name, set }), [name]);
  return <Context value={value}>{children}</Context>;
}
export const useChosen = () => useContext(Context);
