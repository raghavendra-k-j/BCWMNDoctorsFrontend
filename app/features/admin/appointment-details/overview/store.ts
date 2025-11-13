import type { SessionStore } from "@/features/session/store";
import { makeObservable } from "mobx";
import type { AppointmentDetailsStore } from "../store";

type AppointmentOverviewStoreProps = {
    sessionStore: SessionStore;
    detailsStore: AppointmentDetailsStore;
}


export class AppointmentOverviewStore {

    detailsStore: AppointmentDetailsStore;
    sessionStore: SessionStore;

    constructor(props: AppointmentOverviewStoreProps) {
        this.sessionStore = props.sessionStore;
        this.detailsStore = props.detailsStore;
        makeObservable(this, {
        });
    }

    get details() {
        return this.detailsStore.details;
    }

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

}