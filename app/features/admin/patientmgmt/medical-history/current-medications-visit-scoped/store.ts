import type { AppError } from "@/core/error/app-error";
import type { ResEither } from "@/core/utils/res-either";
import type { PrescriptionDetails } from "@/domain/prescriptions/models/prescription";
import type { PrescriptionSummary } from "@/domain/prescriptions/models/prescription-summary";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";

//#region Types
export enum CurrentMedicationsTab {
    UPSERT = "UPSERT",
    LIST = "LIST"
}

export type CurrentMedicationsTabConfig = NavTabItemConfig<CurrentMedicationsTab>;

export interface NavTabItemConfig<T> {
    id: T;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    iconFg: string;
    badgeBg: string;
    badgeFg: string;
}
//#endregion

export type VisitScopedCurrentMedicationsDataProvider = {
    readonly loadVisitCurrentMedicationsSummary: () => Promise<ResEither<AppError, PrescriptionSummary[]>>;
    readonly loadVisitPrescriptions: (visitId: string) => Promise<ResEither<AppError, PrescriptionDetails[]>>;
}

//#region Context and Hooks
export const CurrentMedicationsTabContext = createContext<CurrentMedicationsTabStore | null>(null);
export const useCurrentMedicationsTab = () => {
    const store = useContext(CurrentMedicationsTabContext);
    if (!store) {
        throw new Error("CurrentMedicationsTabContext not found");
    }
    return store;
}
//#endregion

//#region Store
export class CurrentMedicationsTabStore {

    private _activeTab: CurrentMedicationsTab;

    constructor() {
        this._activeTab = CurrentMedicationsTab.UPSERT;
        makeObservable<CurrentMedicationsTabStore, "_activeTab">(this, {
            _activeTab: observable.ref,
        });
    }

    mount() {

    }

    unmount() {

    }


    get activeTab() {
        return this._activeTab;
    }

    setActiveTab(tab: CurrentMedicationsTab) {
        runInAction(() => {
            this._activeTab = tab;
        });
    }
}