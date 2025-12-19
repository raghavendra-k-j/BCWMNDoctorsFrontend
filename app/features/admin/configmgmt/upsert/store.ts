import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { ConfigItem, SaveConfigReq } from "@/domain/configmgmt/models/config-mgmt-models";
import { createConfig, updateConfig } from "@/domain/configmgmt/services/config-services";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { ConfigUpsertFormStore } from "./form-store";
import { ConfigUpsertMode } from "../list/store";

//region Context and Hook
export const ConfigUpsertContext = createContext<ConfigUpsertStore | null>(null);

export const useConfigUpsertStore = () => {
    const store = useContext(ConfigUpsertContext);
    if (!store) {
        throw new Error("useConfigUpsertStore must be used within a ConfigUpsertContext.Provider");
    }
    return store;
};
//endregion


//region Types
type ConfigUpsertStoreProps = {
    config: ConfigItem | null;
    onClose: () => void;
    onSave: () => void;
    mode: ConfigUpsertMode;
}
//endregion


//region Store
export class ConfigUpsertStore {

    // Props
    readonly config: ConfigItem | null;
    readonly onClose: () => void;
    readonly onSave: () => void;
    readonly mode: ConfigUpsertMode;

    // Sub-stores
    readonly formStore: ConfigUpsertFormStore;

    // State
    initLoadState: DataState<undefined> = DataState.init();
    saveState: DataState<ConfigItem> = DataState.init();

    constructor({ config, onClose, onSave, mode }: ConfigUpsertStoreProps) {
        this.config = config;
        this.onClose = onClose;
        this.onSave = onSave;
        this.mode = mode;

        this.formStore = new ConfigUpsertFormStore({ upsertStore: this });

        makeObservable(this, {
            initLoadState: observable.ref,
            saveState: observable.ref,
        });
    }

    //region Getters
    get isCreateMode(): boolean {
        return this.mode === ConfigUpsertMode.CREATE;
    }

    get isUpdateMode(): boolean {
        return this.mode === ConfigUpsertMode.UPDATE;
    }

    get configId(): number | null {
        return this.config?.configId ?? null;
    }
    //endregion


    //region Load ConfigDetails
    async loadInitData() {
        if (this.isCreateMode) {
            // Create mode, no config details to load
            runInAction(() => {
                this.initLoadState = DataState.data(undefined);
            });
            return;
        }

        // Update mode - populate form from config object
        if (this.config) {
            try {
                runInAction(() => {
                    this.initLoadState = DataState.loading();
                });
                
                // Populate form with config data
                this.formStore.populateFormData(this.config);
                
                runInAction(() => {
                    this.initLoadState = DataState.data(undefined);
                });
            }
            catch (error) {
                logger.error("Failed to load config details", error);
                const appError = toAppError(error);
                runInAction(() => {
                    this.initLoadState = DataState.error(appError);
                });
            }
        } else {
            // No config provided for update mode - this shouldn't happen
            logger.error("No config provided for update mode");
            runInAction(() => {
                this.initLoadState = DataState.error(toAppError(new Error("Configuration not found")));
            });
        }
    }
    //endregion


    //region Form Validation and Saving
    validateForm(): boolean {
        const isFormValid = this.formStore.validateCurrentFields();
        if (!isFormValid) {
            toast.error("Please correct the errors in the form.");
            return false;
        }
        return true;
    }

    async saveConfigDetails() {
        const isValid = this.validateForm();
        if (!isValid) {
            return;
        }
        try {
            runInAction(() => {
                this.saveState = DataState.loading();
            });
            
            const formStore = this.formStore;
            const saveReq: SaveConfigReq = {
                configId: this.configId ?? undefined,
                configKey: formStore.configKey.value,
                configValue: formStore.getFormattedValue(),
                dataType: formStore.selectedDataType,
                configGroup: formStore.configGroup.value || undefined,
            };

            let result: ConfigItem;
            if (this.isUpdateMode && this.configId) {
                result = (await updateConfig(this.configId, saveReq)).getOrThrow();
            } else {
                result = (await createConfig(saveReq)).getOrThrow();
            }

            runInAction(() => {
                this.saveState = DataState.data(result);
            });

            this.onSave();

            const successMessage = this.isUpdateMode 
                ? "Configuration updated successfully." 
                : "Configuration created successfully.";
            toast.success(successMessage);
        }
        catch (error) {
            logger.error("Failed to save config details", error);
            const appError = toAppError(error);
            this.saveState = DataState.error(appError);
            toast.error(appError.message, {
                description: appError.description
            });
        }
    }
    //endregion
}

export { ConfigUpsertMode };
