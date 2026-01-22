import { toAppError } from "@/core/error/app-error-factory";
import { ApptComputedStatus } from "@/domain/appt/models/appt-common-types";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import { getApptDetails } from "@/domain/appt/services/apptmgmt-service";
import { computeApptComputedStatus } from "@/domain/appt/utils/appt-common-utils";
import type { InAppMeetingStore } from "@/features/meeting/in-app";
import type { SessionStore } from "@/features/session/store";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";

//#region Context and Hooks
// Code Review: COMPLETED
export const ApptDetailsContext = createContext<ApptDetailsStore | null>(null);
export function useApptDetailsStore(): ApptDetailsStore {
    const store = useContext(ApptDetailsContext);
    if (!store) {
        throw new Error("useApptDetailsStore must be used within a ApptDetailsContext.Provider");
    }
    return store;
}
//#endregion



//#region Types and Interfaces
// Code Review: COMPLETED
type ApptDetailsStoreProps = {
    navigate: NavigateFunction;
    apptId: string;
    sessionStore: SessionStore;
    inAppMeetingStore: InAppMeetingStore;
    t: TFunction;
};
//#endregion


//#region Store
// Code Review: COMPLETED
export class ApptDetailsStore {

    // Props
    navigate: NavigateFunction;
    apptId: string;
    sessionStore: SessionStore;
    inAppMeetingStore: InAppMeetingStore;
    t: TFunction;

    // States
    initDataState: DataState<void> = DataState.init();
    private _apptDetails: ApptDetails | null = null;
    private _computedApptStatus: ApptComputedStatus | null = null;
    isCancelDialogOpen: boolean = false;
    resheduleDialogOpen: boolean = false;
    isCancellationDetailsDialogOpen: boolean = false;
    isRescheduleDetailsDialogOpen: boolean = false;

    //#region Constructor
    constructor(props: ApptDetailsStoreProps) {
        this.apptId = props.apptId;
        this.navigate = props.navigate;
        this.sessionStore = props.sessionStore;
        this.inAppMeetingStore = props.inAppMeetingStore;
        this.t = props.t;
        makeObservable<ApptDetailsStore, "_apptDetails" | "_computedApptStatus">(this, {
            initDataState: observable.ref,
            _apptDetails: observable.ref,
            _computedApptStatus: observable,
            isCancelDialogOpen: observable,
            resheduleDialogOpen: observable,
            isCancellationDetailsDialogOpen: observable,
            isRescheduleDetailsDialogOpen: observable,
        });
    }
    //#endregion


    //#region Layout Lifecycle
    mount() {
        if (this.initDataState.isInit) {
            this.loadAppointmentDetails();
        }
    }

    unmount() {
        // Cleanup if needed
    }
    //#endregion




    //#region Cancel and Reschedule Dialogs
    setCancelDialogOpen(isOpen: boolean) {
        runInAction(() => {
            this.isCancelDialogOpen = isOpen;
        });
    }

    setRescheduleDialogOpen(isOpen: boolean) {
        runInAction(() => {
            this.resheduleDialogOpen = isOpen;
        });
    }

    setCancellationDetailsDialogOpen(isOpen: boolean) {
        runInAction(() => {
            this.isCancellationDetailsDialogOpen = isOpen;
        });
        if (isOpen) {
             console.log("Open Cancellation Details Dialog");
        }
    }

    setRescheduleDetailsDialogOpen(isOpen: boolean) {
        runInAction(() => {
            this.isRescheduleDetailsDialogOpen = isOpen;
        });
        if (isOpen) {
             console.log("Open Reschedule Details Dialog");
        }
    }

    onAppointmentCancelled() {
        this.setCancelDialogOpen(false);
        this.loadAppointmentDetails();
    }

    onAppointmentRescheduled() {
        this.setRescheduleDialogOpen(false);
        this.loadAppointmentDetails();
    }
    //#endregion


    //#region Common Getters and Setters
    get actor() {
        return this.sessionStore.currentUser;
    }

    get apptDetails() {
        return this._apptDetails!;
    }

    get computedApptStatus() {
        return this._computedApptStatus!;
    }

    updateAppointmentDetails(details: ApptDetails) {
        this.loadAppointmentDetails();
    }
    //#endregion


    //#region Load Appointmetn Details
    async loadAppointmentDetails() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            const details = (await getApptDetails(this.apptId)).getOrThrow();
            const computedStatus = computeApptComputedStatus(details.status, details.slotInfo.isHoldExpired === true);

            runInAction(() => {
                this._apptDetails = details;
                this._computedApptStatus = computedStatus;
                this.initDataState = DataState.data(undefined);
            });
        }
        catch (error) {
            console.error("Error loading appointment details:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initDataState = DataState.error(appError);
            });
        }
    }
    //#endregion

    //#region Actions
    joinMeetingInApp() {
        const meetingDetails = this.apptDetails.meetingDetails;
        const participant = meetingDetails?.participants?.[0];
        if (!meetingDetails || !participant) return;
        this.inAppMeetingStore.joinMeeting({
            meetingLink: meetingDetails.apptMeetingId,
            participantId: participant.meetingParticipantId,
            password: participant.password ?? ''
        });
    }

    viewVisit() {
        console.log("View Visit", this.apptDetails.visitId);
    }
    //#endregion
}
//#endregion
