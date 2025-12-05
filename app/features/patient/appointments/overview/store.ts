import type { SessionStore } from "@/features/session/store";
import { makeObservable } from "mobx";
import type { ApptDetailsStore } from "@/features/patient/appointments/details/store";


type AppointmentOverviewStoreProps = {
    sessionStore: SessionStore;
    detailsStore: ApptDetailsStore;
}


export class AppointmentOverviewStore {

    detailsStore: ApptDetailsStore;
    sessionStore: SessionStore;

    constructor(props: AppointmentOverviewStoreProps) {
        this.sessionStore = props.sessionStore;
        this.detailsStore = props.detailsStore;
        makeObservable(this, {
        });
    }

    get details() {
        return this.detailsStore.apptDetails;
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