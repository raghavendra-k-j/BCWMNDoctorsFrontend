import React from "react";
<<<<<<< HEAD
import type { ColumnDef, RowClickCallback } from "./data-table-models";
=======
import type { ColumnDef } from "./data-table-models";
>>>>>>> feature/forgot-and-change-password
import { DataTableLoader } from "./data-table-state-views";
import { action, computed, makeObservable, observable } from "mobx";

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
<<<<<<< HEAD
    onRowClick?: RowClickCallback<T>;
=======
>>>>>>> feature/forgot-and-change-password
    hiddenColumnsIds: Set<string>;

    constructor(params: {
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
<<<<<<< HEAD
        onRowClick?: RowClickCallback<T>;
=======
>>>>>>> feature/forgot-and-change-password
    }) {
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
<<<<<<< HEAD
        this.onRowClick = params.onRowClick;
=======
>>>>>>> feature/forgot-and-change-password
        const hiddenColumns = new Set<string>();
        this.columns.forEach(col => {
            if (col.hidden === true) {
                hiddenColumns.add(col.id);
            }
        });
        this.hiddenColumnsIds = hiddenColumns;
        makeObservable(this, {
            hiddenColumnsIds: observable.shallow,
            toggleColumnVisibility: action,
            visibleColumns: computed,
            visibleColCount: computed,
        });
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