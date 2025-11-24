import { facilityConfig } from "@/core/config/facility-config";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { FacilityDetails } from "@/domain/facilitymgmt/models/facility-details";
import { getFacilityDetailsById } from "@/domain/facilitymgmt/services/facility-service";
import type { SessionStore } from "@/features/session/store";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";

//region Context and Hook
export const FacilitySettingsContext = createContext<FacilitySettingsStore | null>(null);
export const useFacilitySettingsStore = () => {
    const store = useContext(FacilitySettingsContext);
    if (!store) {
        throw new Error("useFacilitySettingsStore must be used within a FacilitySettingsContext.Provider");
    }
    return store;
};
//endregion

//region Types
export enum SettingsViewMode {
    VIEW = 'view',
    EDIT = 'edit',
}

export type FacilitySettingsStoreProps = {
    sessionStore: SessionStore;
    t: TFunction;
}
//endregion


//region Store
export class FacilitySettingsStore {

    // Input Properties
    sessionStore: SessionStore;
    t: TFunction;

    // States
    settingsViewMode: SettingsViewMode = SettingsViewMode.VIEW;
    initDataState: DataState<void> = DataState.init();
    _facilityDetails: FacilityDetails | null = null;

    constructor(props: FacilitySettingsStoreProps) {
        this.sessionStore = props.sessionStore;
        this.t = props.t;
        makeObservable(this, {
            settingsViewMode: observable.ref,
            initDataState: observable.ref,
            _facilityDetails: observable.ref,
        });
    }

    get facilityDetails(): FacilityDetails {
        return this._facilityDetails!;
    }

    setViewMode(mode: SettingsViewMode) {
        runInAction(() => {
            this.settingsViewMode = mode;
        });
    }

    //region Loading
    async loadFacilityData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            this._facilityDetails = (await getFacilityDetailsById(facilityConfig.facilityId.toString())).getOrThrow();
            runInAction(() => {
                this.initDataState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("loadFacilityData failed:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initDataState = DataState.error(appError);
            });
        }
    }
    //endregion
}