import type { SessionStore } from "@/features/session/store";
import { makeObservable } from "mobx";
import { createContext, useContext } from "react";
import type { ApptDetailsStore } from "../details/store";
import type { TFunction } from "i18next";

//#region Context and Hooks
export const AppointmentOverviewContext = createContext<AppointmentOverviewStore | null>(null);

export const useAppointmentOverviewStore = () => {
    const store = useContext(AppointmentOverviewContext);
    if (!store) {
        throw new Error("useAppointmentOverviewStore must be used within a AppointmentOverviewContext.Provider");
    }
    return store;
};
//#endregion


//#region Types
type AppointmentOverviewStoreProps = {
    sessionStore: SessionStore;
    detailsStore: ApptDetailsStore;
    t: TFunction;
}
//#endregion


//#region Store
export class AppointmentOverviewStore {

    //#region Properties
    detailsStore: ApptDetailsStore;
    sessionStore: SessionStore;
    t: TFunction;
    //#endregion

    //#region Constructor
    constructor(props: AppointmentOverviewStoreProps) {
        this.sessionStore = props.sessionStore;
        this.detailsStore = props.detailsStore;
        this.t = props.t;
        makeObservable(this, {
        });
    }
    //#endregion

    //#region Getters - Appointment Details
    get details() {
        return this.detailsStore.apptDetails;
    }
    //#endregion

    //#region Getters - UI Visibility
    get showCancel() {
        return this.details.status.isTenative || this.details.status.isConfirmed;
    }

    get showReschedule() {
        return this.details.status.isTenative || this.details.status.isConfirmed;
    }

    get showJoinMeeting() {
        if (!this.details.status.isConfirmed) {
            return false;
        }
        const adminUser = this.sessionStore.adminUser;
        if (adminUser.sessionRole.type.isDoctor) {
            //TODO: check if appointment is for this doctor
            return true;
        }
        return false;
    }
    //#endregion

    //#region Actions - Cancel
    openCancelDialog(): void {
        this.detailsStore.setCancelDialogOpen(true);
    }
    //#endregion

    //#region Actions - Reschedule
    openRescheduleDialog(): void {
        this.detailsStore.setRescheduleDialogOpen(true);
    }
    //#endregion

}
//#endregion