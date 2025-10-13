import { createContext, useContext } from "react";
import type { DataTableStore } from "./data-table-store";

export const DataTableContext = createContext<DataTableStore | null>(null);

export const useDataTableContext = () => {
    const context = useContext(DataTableContext);
    if (!context) {
        throw new Error("useDataTableContext must be used within a DataTableProvider");
    }
    return context;
}