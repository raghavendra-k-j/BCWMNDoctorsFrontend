import { createContext, useContext } from "react";
import { PastHistoryStore } from "./store";

export const PastHistoryContext =
  createContext<PastHistoryStore | null>(null);

export const usePastHistoryStore = (): PastHistoryStore => {
  const store = useContext(PastHistoryContext);
  if (!store) throw new Error("PastHistoryContext not found");
  return store;
};
