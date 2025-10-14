import { createContext, useContext } from "react";
import type { DataTableStore } from "./data-table-store";

export const DataTableContext = createContext<DataTableStore<any> | null>(null);

export function useDataTableContext<T = any>() {
  const ctx = useContext(DataTableContext) as DataTableStore<T> | null;
  if (!ctx) throw new Error("useDataTableContext must be used within a DataTableProvider");
  return ctx;
}