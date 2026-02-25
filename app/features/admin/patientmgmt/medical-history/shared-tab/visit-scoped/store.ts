import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";

//#region Types
export enum VisitScopedTab {
    UPSERT = "UPSERT",
    LIST = "LIST"
}
//#endregion

//#region Context and Hooks
export const VisitScopedStoreContext = createContext<VisitScopedStore | null>(null);
export const useVisitScopedStore = () => {
    const store = useContext(VisitScopedStoreContext);
    if (!store) {
        throw new Error("VisitScopedStoreContext not found");
    }
    return store;
}
//#endregion

//#region Store
export class VisitScopedStore {

    private _activeTab: VisitScopedTab;

    constructor() {
        this._activeTab = VisitScopedTab.UPSERT;
        makeObservable<VisitScopedStore, "_activeTab">(this, {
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

    setActiveTab(tab: VisitScopedTab) {
        runInAction(() => {
            this._activeTab = tab;
        });
    }
}