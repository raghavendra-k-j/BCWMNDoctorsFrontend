import { logger } from "@/core/utils/logger";
import {
    getDefaultIcdVersion,
    getDefaultSearchColumn,
    getDefaultSearchMode,
    IcdSearchMode,
    tryParseIcdSearchMode,
    type IcdCode
} from "@/domain/common/models/icd-code-models";
import type { PagedRes } from "@/domain/common/models/paged-res";
import { getIcdCodeByIcdCode, queryIcdCodes } from "@/domain/common/services/icd-codes-service";
import { DEFAULT_LARGE_DATASET_PAGE_SIZE, DEFAULT_PAGE_NUMBER } from "@/features/shared/const/pagination-const";
import { debounce, type DebouncedFn } from "@/features/shared/utils/debounce";
import { parseApiError } from "@/infra/api/api-error-utils";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";

//#region Context and Hooks
export const IcdSelectorContext = createContext<IcdSelectorStore | null>(null);
export const useIcdSelectorStore = () => {
    const context = useContext(IcdSelectorContext);
    if (!context) {
        throw new Error("useIcdSelectorStore must be used within IcdSelectorContext.Provider");
    }
    return context;
};
//#endregion


//#region Types & Props
const SAVED_SEARCH_MODE_KEY = "icd_search_mode";

export type IcdCodeInitValue = IcdCode | string | null;
export type IcdCodeSelectorViewMode = "list" | "settings";

export interface IcdSelectorStoreProps {
    t: TFunction;
    initialValue: IcdCodeInitValue;
    onSelected: (value: IcdCode) => void;
    enableSearchModeChange: boolean;
}
//#endregion


//#region Store
export class IcdSelectorStore {

    //#region Readonly Props
    readonly t: TFunction;
    readonly initialValue: IcdCodeInitValue;
    readonly onSelectedCallback: (value: IcdCode) => void;
    readonly enableSearchModeChange: boolean;
    //#endregion

    //#region Observable State
    initValueState: DataState<void> = DataState.init();
    queryState: DataState<void> = DataState.init();
    searchQuery: string = "";
    pageNumber: number = DEFAULT_PAGE_NUMBER;
    focusedIndex: number = -1;
    viewMode: IcdCodeSelectorViewMode = "list";

    private _pagedRes: PagedRes<IcdCode> | null = null;
    private _searchMode: IcdSearchMode;
    private _selectedValue: IcdCode | null = null;
    //#endregion

    //#region Private
    private debouncedSearch: DebouncedFn | null = null;
    //#endregion

    constructor(props: IcdSelectorStoreProps) {
        this.t = props.t;
        this.initialValue = props.initialValue;
        this.onSelectedCallback = props.onSelected;
        this.enableSearchModeChange = props.enableSearchModeChange;
        this._searchMode = getDefaultSearchMode();

        makeObservable<IcdSelectorStore, "_pagedRes" | "_searchMode" | "_selectedValue">(this, {
            initValueState: observable.ref,
            queryState: observable.ref,
            searchQuery: observable,
            pageNumber: observable,
            focusedIndex: observable,
            viewMode: observable,
            _pagedRes: observable.ref,
            _searchMode: observable,
            _selectedValue: observable,
        });
    }

    //#region Lifecycle
    mount() {
        this.loadSavedSearchMode();
        this.debouncedSearch = debounce({
            callback: () => this.loadResults({ pageNumber: DEFAULT_PAGE_NUMBER }),
            delay: 500
        });

        // Handle initial value
        if (this.initialValue) {
            if (typeof this.initialValue === "string") {
                this.loadInitialValue(this.initialValue);
            } else {
                this._selectedValue = this.initialValue;
            }
        }

        if (this.queryState.isInit) {
            this.loadResults({ pageNumber: DEFAULT_PAGE_NUMBER });
        }
    }

    unmount() {
        this.debouncedSearch?.cancel();
        this.debouncedSearch = null;
        runInAction(() => {
            this.initValueState = DataState.init();
            this.queryState = DataState.init();
        });
    }
    //#endregion

    //#region Getters
    get searchMode(): IcdSearchMode {
        return this._searchMode;
    }

    get icdVersion(): string {
        return getDefaultIcdVersion();
    }

    get selectedValue(): IcdCode | null {
        return this._selectedValue;
    }

    get pagedRes(): PagedRes<IcdCode> {
        return this._pagedRes!;
    }

    get totalPages(): number {
        if (!this._pagedRes) return 0;
        return Math.ceil(Number(this._pagedRes.totalElements) / DEFAULT_LARGE_DATASET_PAGE_SIZE);
    }

    get hasNextPage(): boolean {
        return (this.pageNumber + 1) < this.totalPages;
    }

    get hasPrevPage(): boolean {
        return this.pageNumber > DEFAULT_PAGE_NUMBER;
    }
    //#endregion

    //#region Actions
    setViewMode(mode: IcdCodeSelectorViewMode) {
        runInAction(() => {
            this.viewMode = mode;
        });
    }

    setSelectedValue(value: IcdCode | null) {
        runInAction(() => {
            this._selectedValue = value;
        });
        if (value && this.onSelectedCallback) {
            this.onSelectedCallback(value);
        }
    }

    onSearchQueryChanged(query: string) {
        runInAction(() => {
            this.searchQuery = query;
        });
        this.debouncedSearch?.();
    }

    setSearchModeAndReload(mode: IcdSearchMode) {
        localStorage.setItem(SAVED_SEARCH_MODE_KEY, mode);
        runInAction(() => {
            this._searchMode = mode;
        });
        this.loadResults({ pageNumber: DEFAULT_PAGE_NUMBER });
        this.setViewMode("list");
    }
    //#endregion

    //#region Pagination
    getPageRange(): { start: number; end: number; total: number } | null {
        if (!this._pagedRes) return null;

        const total = Number(this._pagedRes.totalElements);
        if (total === 0) return { start: 0, end: 0, total: 0 };

        const start = (this.pageNumber * DEFAULT_LARGE_DATASET_PAGE_SIZE) + 1;
        const end = Math.min((start + DEFAULT_LARGE_DATASET_PAGE_SIZE - 1), total);

        return { start, end, total };
    }
    //#endregion

    //#region Data Loading
    private loadSavedSearchMode() {
        const savedValue = localStorage.getItem(SAVED_SEARCH_MODE_KEY)?.trim() || null;
        const parsedValue = tryParseIcdSearchMode(savedValue) || getDefaultSearchMode();
        runInAction(() => {
            this._searchMode = parsedValue;
        });
    }

    async loadResults({ pageNumber }: { pageNumber: number } = { pageNumber: DEFAULT_PAGE_NUMBER }) {
        try {
            runInAction(() => {
                this.queryState = DataState.loading();
            });
            const response = (await queryIcdCodes({
                pageNumber: pageNumber,
                pageSize: DEFAULT_LARGE_DATASET_PAGE_SIZE,
                searchQuery: this.searchQuery,
                mode: this._searchMode,
                column: getDefaultSearchColumn(),
                icdVersion: getDefaultIcdVersion(),
            })).getOrThrow();

            runInAction(() => {
                this._pagedRes = response;
                this.pageNumber = pageNumber;
                this.queryState = DataState.data(undefined);
            });
        }
        catch (e) {
            logger.error("Error loading icd codes", e);
            const error = parseApiError(e);
            runInAction(() => {
                this.queryState = DataState.error(error);
            });
        }
    }

    async loadInitialValue(icdCode: string) {
        try {
            runInAction(() => {
                this.initValueState = DataState.loading();
            });
            const response = (await getIcdCodeByIcdCode(icdCode)).getOrThrow();
            runInAction(() => {
                this._selectedValue = response;
                this.initValueState = DataState.data(undefined);
            });
        }
        catch (e) {
            logger.debug("Error loading initial icd code", e);
            const error = parseApiError(e);
            runInAction(() => {
                this.initValueState = DataState.error(error);
            });
        }
    }
    //#endregion

    //#region Keyboard Navigation
    focusNext() {
        const count = this._pagedRes?.content.length ?? 0;
        runInAction(() => {
            if (count === 0) return;
            this.focusedIndex = Math.min(this.focusedIndex + 1, count - 1);
        });
    }

    focusPrev() {
        const count = this._pagedRes?.content.length ?? 0;
        runInAction(() => {
            if (count === 0) return;
            this.focusedIndex = Math.max(this.focusedIndex - 1, 0);
        });
    }

    selectFocused() {
        const count = this._pagedRes?.content.length ?? 0;
        if (this.focusedIndex >= 0 && this.focusedIndex < count) {
            const item = this._pagedRes?.content[this.focusedIndex];
            if (item) {
                this.setSelectedValue(item);
            }
        }
    }

    resetFocus() {
        runInAction(() => {
            this.focusedIndex = -1;
        });
    }
    //#endregion
}
//#endregion