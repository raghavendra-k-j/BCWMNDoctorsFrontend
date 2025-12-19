import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import type { ConfigItem } from "@/domain/configmgmt/models/config-mgmt-models";
import { deleteConfigById, loadConfigs } from "@/domain/configmgmt/services/config-services";
import type { SessionStore } from "@/features/session/store";
import { debounce } from "@/features/shared/utils/debounce";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";

//region Context and Hook
export const ConfigsListContext = createContext<ConfigsListStore | null>(null);
export const useConfigsListStore = () => {
    const store = useContext(ConfigsListContext);
    if (!store) {
        throw new Error("useConfigsListStore must be used within a ConfigsListContext.Provider");
    }
    return store;
};
//endregion


//region Types
export enum ConfigUpsertMode {
    CREATE = "CREATE",
    UPDATE = "UPDATE",
}

export type UpsertConfigModalState = {
    isOpen: boolean;
    config: ConfigItem | null;
    mode: ConfigUpsertMode;
}

export type DeleteConfigModalState = {
    isOpen: boolean;
    config: ConfigItem;
}
//endregion

//region Store
export class ConfigsListStore {

    // Search and Filter
    searchQuery: string = '';
    groupFilter: string | null = null;

    // States
    configsListState: DataState<ConfigItem[]> = DataState.init();
    upsertModalState?: UpsertConfigModalState;
    deleteModalState?: DeleteConfigModalState;
    deleteState: DataState<void> = DataState.init();

    sessionStore: SessionStore;

    private debouncedLoadConfigs: () => void;

    constructor({ sessionStore }: { sessionStore: SessionStore }) {
        this.sessionStore = sessionStore;
        makeObservable(this, {
            // Search and Filter
            searchQuery: observable,
            groupFilter: observable,

            // State
            configsListState: observable.ref,
            upsertModalState: observable.ref,
            deleteModalState: observable.ref,
            deleteState: observable.ref,
        });
        this.debouncedLoadConfigs = debounce({ callback: () => this.loadConfigsList() });
    }

    get configsList(): ConfigItem[] {
        return this.configsListState.value ?? [];
    }

    get filteredConfigsList(): ConfigItem[] {
        let configs = this.configsList;

        // Filter by search query
        if (this.searchQuery.trim()) {
            const query = this.searchQuery.toLowerCase();
            configs = configs.filter(c =>
                c.configKey.toLowerCase().includes(query) ||
                c.configValue.toLowerCase().includes(query) ||
                c.configGroup?.toLowerCase().includes(query)
            );
        }

        // Filter by group
        if (this.groupFilter) {
            configs = configs.filter(c => c.configGroup === this.groupFilter);
        }

        return configs;
    }

    get availableGroups(): string[] {
        const groups = new Set<string>();
        this.configsList.forEach(c => {
            if (c.configGroup) {
                groups.add(c.configGroup);
            }
        });
        return Array.from(groups).sort();
    }

    get currentActor() {
        return this.sessionStore.adminUser;
    }


    //region Search and Filter
    get hasSearchOrFilter(): boolean {
        return this.searchQuery.trim() !== '' || this.groupFilter !== null;
    }

    changeSearchQuery(query: string) {
        runInAction(() => {
            this.searchQuery = query;
        });
    }

    changeGroupFilter(group: string | null) {
        runInAction(() => {
            this.groupFilter = group;
        });
    }
    //endregion


    //region List Loading
    async loadConfigsList() {
        try {
            runInAction(() => {
                this.configsListState = DataState.loading();
            });
            const res = (await loadConfigs()).getOrThrow();
            runInAction(() => {
                this.configsListState = DataState.data(res);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.configsListState = DataState.error(appError);
            });
        }
    }

    async resetAndLoadConfigsList() {
        runInAction(() => {
            this.searchQuery = '';
            this.groupFilter = null;
        });
        await this.loadConfigsList();
    }
    //endregion

    //region Upsert Modal
    closeUpsertModal(): void {
        runInAction(() => {
            this.upsertModalState = undefined;
        });
    }

    openConfigUpsertModal({ config }: { config?: ConfigItem } = {}): void {
        runInAction(() => {
            this.upsertModalState = {
                isOpen: true,
                config: config ?? null,
                mode: config ? ConfigUpsertMode.UPDATE : ConfigUpsertMode.CREATE,
            };
        });
    }
    //endregion

    //region Delete Modal
    openDeleteModal(config: ConfigItem): void {
        runInAction(() => {
            this.deleteModalState = {
                isOpen: true,
                config,
            };
        });
    }

    closeDeleteModal(): void {
        runInAction(() => {
            this.deleteModalState = undefined;
        });
    }

    async deleteConfig(configId: number): Promise<ResEither<AppError, void>> {
        try {
            runInAction(() => {
                this.deleteState = DataState.loading();
            });
            const result = await deleteConfigById(configId);
            if (result.isError()) {
                throw result.getError();
            }
            runInAction(() => {
                this.deleteState = DataState.data(undefined);
            });
            return ResEither.data(undefined);
        }
        catch (error) {
            logger.error("Error deleting config", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.deleteState = DataState.error(appError);
            });
            return ResEither.error(appError);
        }
    }
    //endregion
}
