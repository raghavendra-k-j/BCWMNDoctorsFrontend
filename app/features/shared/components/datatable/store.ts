import { action, computed, makeObservable, observable } from "mobx";
import React, { createContext, useContext } from "react";
import { DataTableLoader } from "./components";
import type { ColumnDef, RowClickCallback } from "./models";

//#region Context and Hooks
export const DataTableContext = createContext<DataTableStore<any> | null>(null);
export function useDataTableContext<T = any>() {
    const ctx = useContext(DataTableContext) as DataTableStore<T> | null;
    if (!ctx) throw new Error("useDataTableContext must be used within a DataTableProvider");
    return ctx;
}
//#endregion

//#region Store
type DataTableStoreParams<T> = {
    columns: ColumnDef<T>[];

    isInit: () => boolean;
    isLoading: () => boolean;
    isError: () => boolean;
    isLoaded: () => boolean;
    getError: () => Error;
    getData: () => T[];

    errorRenderFn: (error: Error) => React.ReactNode;
    loadingRenderFn?: () => React.ReactNode;
    emptyRenderFn: () => React.ReactNode;

    onRowClick?: RowClickCallback<T>;
    nullValueRenderer?: () => React.ReactNode;
};

export class DataTableStore<T = any> {
    columns: ColumnDef<T>[];

    isInit: () => boolean;
    isLoading: () => boolean;
    isError: () => boolean;
    isLoaded: () => boolean;
    getError: () => Error;
    getData: () => T[];

    errorRenderFn: (error: Error) => React.ReactNode;
    loadingRenderFn: () => React.ReactNode;
    emptyRenderFn: () => React.ReactNode;

    onRowClick?: RowClickCallback<T>;
    hiddenColumnsIds: Set<string>;
    nullValueRenderer: () => React.ReactNode;

    constructor(params: DataTableStoreParams<T>) {
        this.columns = [];
        this.isInit = () => false;
        this.isLoading = () => false;
        this.isError = () => false;
        this.isLoaded = () => false;
        this.getError = () => new Error("Unknown error");
        this.getData = () => [];
        this.errorRenderFn = () => null;
        this.loadingRenderFn = () => React.createElement(DataTableLoader);
        this.emptyRenderFn = () => null;
        this.hiddenColumnsIds = new Set<string>();
        this.nullValueRenderer = () => "-";

        makeObservable(this, {
            columns: observable.ref,
            hiddenColumnsIds: observable.shallow,
            syncProps: action,
            toggleColumnVisibility: action,
            visibleColumns: computed,
            visibleColCount: computed,
        });

        this.syncProps(params);
    }

    syncProps(params: DataTableStoreParams<T>) {
        this.columns = params.columns;
        this.isInit = params.isInit;
        this.isLoading = params.isLoading;
        this.isError = params.isError;
        this.isLoaded = params.isLoaded;
        this.getError = params.getError;
        this.getData = params.getData;
        this.errorRenderFn = params.errorRenderFn;
        this.loadingRenderFn = params.loadingRenderFn || (() => React.createElement(DataTableLoader));
        this.emptyRenderFn = params.emptyRenderFn;
        this.onRowClick = params.onRowClick;
        this.nullValueRenderer = params.nullValueRenderer || (() => "-");

        const validIds = new Set(params.columns.map((col) => col.id));
        const nextHiddenIds = new Set(
            [...this.hiddenColumnsIds].filter((id) => validIds.has(id))
        );

        params.columns.forEach((col) => {
            if (col.hidden === true) {
                nextHiddenIds.add(col.id);
            }
        });

        this.hiddenColumnsIds = nextHiddenIds;
    }

    isHidden(columnId: string): boolean {
        return this.hiddenColumnsIds.has(columnId);
    }

    toggleColumnVisibility(columnId: string) {
        if (this.hiddenColumnsIds.has(columnId)) {
            this.hiddenColumnsIds.delete(columnId);
        } else {
            this.hiddenColumnsIds.add(columnId);
        }
    }

    get visibleColumns(): ColumnDef<T>[] {
        return this.columns.filter(col => !this.hiddenColumnsIds.has(col.id));
    }

    get visibleColCount(): number {
        return this.visibleColumns.length;
    }
}
//#endregion
