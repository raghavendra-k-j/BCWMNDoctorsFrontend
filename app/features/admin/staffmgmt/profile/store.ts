import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { ProfileViewMode } from "../details/types";

//#region Context and Hook

export const StaffProfileContext = createContext<StaffProfileStore | null>(null);
export const useStaffProfileStore = () => {
    const store = useContext(StaffProfileContext);
    if (!store) {
        throw new Error("useStaffProfileStore must be used within a StaffProfileContext.Provider");
    }
    return store;
};
//#endregion

//#region Store

export class StaffProfileStore {

    t: TFunction;
    profileViewMode: ProfileViewMode = ProfileViewMode.VIEW;

    constructor({ t }: { t: TFunction }) {
        this.t = t;
        makeObservable(this, {
            profileViewMode: observable.ref,
        });
    }

    //#region Toggle Profile Modes
    enterEditMode() {
        runInAction(() => {
            this.profileViewMode = ProfileViewMode.EDIT;
        });
    }

    enterViewMode() {
        runInAction(() => {
            this.profileViewMode = ProfileViewMode.VIEW;
        });
    }

    toggleProfileMode() {
        runInAction(() => {
            if (this.profileViewMode === ProfileViewMode.VIEW) {
                this.profileViewMode = ProfileViewMode.EDIT;
            } else {
                this.profileViewMode = ProfileViewMode.VIEW;
            }
        });
    }
    //#endregion

}
//#endregion