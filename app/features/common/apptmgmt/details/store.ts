import { toAppError } from "@/core/error/app-error-factory";
import { ApptComputedPaymentStatus, ApptComputedPaymentStatusCategory, ApptComputedStatus } from "@/domain/appt/models/appt-common-types";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import type { ApptPaymentInfo } from "@/domain/appt/models/appt-payment-info";
import { getApptDetails } from "@/domain/appt/services/apptmgmt-service";
import { computeApptComputedPaymentStatus, computeApptComputedStatus, getPaymentStatusCategory } from "@/domain/appt/utils/appt-common-utils";
import type { ApptMeetingPrimaryState } from "@/features/common/apptmgmt/models/appt-meeting-primary-state";
import { requestConfirmedMeetingSwitch } from "@/features/meeting/in-app/request-confirmed-meeting-switch";
import type { InAppMeetingStore } from "@/features/meeting/in-app";
import type { SessionStore } from "@/features/session/store";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { adminAppointmentReportUploadRoute } from "@/features/shared/routes/admin-routes";
import { PatientUploadReportsRoute } from "@/features/shared/routes/patient-routes";
import { buildRouteUrl } from "@/features/shared/utils/route-utils";
import type { NavigateFunction } from "react-router";
import type { ApptDetailsStoreProps } from "./types";
import { logger } from "@/core/utils/logger";

//#region Constants
/** Polling interval for refreshing appointment details (in milliseconds) */
const APPT_DETAILS_POLLING_INTERVAL = 5000;
//#endregion

//#region Context and Hooks
export const ApptDetailsContext = createContext<ApptDetailsStore | null>(null);
export function useApptDetailsStore(): ApptDetailsStore {
    const store = useContext(ApptDetailsContext);
    if (!store) {
        throw new Error("useApptDetailsStore must be used within a ApptDetailsContext.Provider");
    }
    return store;
}
//#endregion

//#region Store
export class ApptDetailsStore {

    // Props
    navigate: NavigateFunction;
    apptId: string;
    sessionStore: SessionStore;
    inAppMeetingStore: InAppMeetingStore | null;
    t: TFunction;

    // States
    initDataState: DataState<void> = DataState.init();
    private _apptDetails: ApptDetails | null = null;
    private _pollingTimer: ReturnType<typeof setInterval> | null = null;
    private _lastDataHash: string | null = null;
    private _computedApptStatus: ApptComputedStatus | null = null;
    private _computedPaymentStatus: ApptComputedPaymentStatus | null = null;
    private _computedPaymentStatusCategory: ApptComputedPaymentStatusCategory | null = null;
    isCancelDialogOpen: boolean = false;
    resheduleDialogOpen: boolean = false;
    isCancellationDetailsDialogOpen: boolean = false;
    isCompleteDialogOpen: boolean = false;
    isVisitDetailsDialogOpen: boolean = false;
    isRescheduleHistoryDialogOpen: boolean = false;

    //#region Constructor
    constructor(props: ApptDetailsStoreProps) {
        this.apptId = props.apptId;
        this.navigate = props.navigate;
        this.sessionStore = props.sessionStore;
        this.inAppMeetingStore = props.inAppMeetingStore;
        this.t = props.t;
        makeObservable<ApptDetailsStore, "_apptDetails" | "_computedApptStatus" | "_computedPaymentStatus">(this, {
            initDataState: observable.ref,
            _apptDetails: observable.ref,
            _computedApptStatus: observable,
            _computedPaymentStatus: observable,
            meetingPrimaryState: computed,
            isAnotherMeetingOpenInApp: computed,
            meetingActionState: computed,
            hasCurrentUserJoinedMeeting: computed,
            isCancelDialogOpen: observable,
            resheduleDialogOpen: observable,
            isCancellationDetailsDialogOpen: observable,
            isCompleteDialogOpen: observable,
            isVisitDetailsDialogOpen: observable,
            isRescheduleHistoryDialogOpen: observable,
        });
    }
    //#endregion

    //#region Layout Lifecycle
    mount() {
        if (this.initDataState.isInit) {
            this.loadAppointmentDetails();
        }
        this.startPolling();
    }

    unmount() {
        this.stopPolling();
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
    }

    onAppointmentCancelled() {
        this.setCancelDialogOpen(false);
        this.loadAppointmentDetails();
    }

    onAppointmentRescheduled() {
        logger.debug("onAppointmentRescheduled called");
        this.setRescheduleDialogOpen(false);
        this.loadAppointmentDetails();
    }

    setCompleteDialogOpen(isOpen: boolean) {
        runInAction(() => {
            this.isCompleteDialogOpen = isOpen;
        });
    }

    onAppointmentCompleted() {
        this.setCompleteDialogOpen(false);
        this.loadAppointmentDetails();
    }

    setVisitDetailsDialogOpen(isOpen: boolean) {
        runInAction(() => {
            this.isVisitDetailsDialogOpen = isOpen;
        });
    }

    setRescheduleHistoryDialogOpen(isOpen: boolean) {
        runInAction(() => {
            this.isRescheduleHistoryDialogOpen = isOpen;
        });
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

    get computedPaymentStatus() {
        return this._computedPaymentStatus!;
    }

    get computedPaymentStatusCategory() {
        return this._computedPaymentStatusCategory!;
    }

    /**
     * Determines the unified meeting state from two possible sources:
     * 1. In-app meeting store (if open for this appointment)
     * 2. Appointment HTTP polling API (if in-app is not open)
     *
     * Priority: In-app state takes precedence when available
     *
     * @returns The unified meeting state: "inProgress" | "maximize" | "join"
     * @readonly
     */
    private getUnifiedMeetingState(): ApptMeetingPrimaryState {
        const meetingId = this.apptDetails.meetingDetails?.apptMeetingId;

        // If in-app meeting store is available, check if it has this meeting open
        if (this.inAppMeetingStore && meetingId) {
            const runtimeState = this.inAppMeetingStore.getMeetingRuntimeState(meetingId);

            // If in-app has this meeting open (not "closed"), use in-app state
            if (runtimeState !== "closed") {
                switch (runtimeState) {
                    case "inProgress":
                        return "inProgress";
                    case "open":
                        return "maximize";
                    default:
                        return "join";
                }
            }
        }

        // In-app meeting view is not open for this appointment
        // Fall back to HTTP polling API state
        const isMeetingLiveFromApi = this.apptDetails.meetingDetails?.isLiveNow === true;

        if (isMeetingLiveFromApi) {
            return "inProgress";
        }

        return "join";
    }

    /**
     * Determines the primary action state for this appointment's meeting.
     *
     * Uses a single source of truth by combining:
     * - In-app meeting store state (when available)
     * - HTTP polling API state (when in-app is not open)
     *
     * Used by {@link ApptStatusHeader} to determine the header display.
     *
     * @readonly
     */
    get meetingPrimaryState(): ApptMeetingPrimaryState {
        return this.getUnifiedMeetingState();
    }

    /**
     * Checks if the current user (patient or doctor viewing the appointment)
     * has joined the meeting.
     *
     * @returns true if the current user's presenceLocation === "IN_CALL"
     * @readonly
     */
    get hasCurrentUserJoinedMeeting(): boolean {
        const meetingDetails = this.apptDetails.meetingDetails;
        if (!meetingDetails) return false;

        // Find the current user's participant by matching userType
        const currentUserParticipant = meetingDetails.participants.find(
            (p) => p.userType === this.actor.userType
        );

        return currentUserParticipant?.presenceLocation === "IN_CALL";
    }

    /**
     * Determines the meeting action state for the primary button.
     *
     * Logic:
     * - If in-app meeting store is open → use in-app state
     * - Otherwise → check if CURRENT USER has joined (not just anyone)
     *
     * This is different from the header which uses isLiveNow (anyone in call).
     *
     * Used by {@link ApptActionsView} to determine the button label and style.
     *
     * @readonly
     */
    get meetingActionState(): ApptMeetingPrimaryState {
        const meetingId = this.apptDetails.meetingDetails?.apptMeetingId;

        // If in-app meeting store is available, check if it has this meeting open
        if (this.inAppMeetingStore && meetingId) {
            const runtimeState = this.inAppMeetingStore.getMeetingRuntimeState(meetingId);

            // If in-app has this meeting open (not "closed"), use in-app state
            if (runtimeState !== "closed") {
                switch (runtimeState) {
                    case "inProgress":
                        return "inProgress";
                    case "open":
                        return "maximize";
                    default:
                        return "join";
                }
            }
        }

        // In-app meeting view is not open for this appointment
        // Check if CURRENT USER has joined (not just anyone)
        if (this.hasCurrentUserJoinedMeeting) {
            return "inProgress";
        }

        return "join";
    }

    /**
     * Checks if a different meeting is currently open in the in-app store.
     *
     * Returns true when the doctor has a meeting open that is NOT this
     * appointment's meeting. This is used to trigger the meeting switch
     * confirmation flow.
     *
     * @readonly
     * @see handleMeetingPrimaryAction
     */
    get isAnotherMeetingOpenInApp() {
        const meetingId = this.apptDetails.meetingDetails?.apptMeetingId;
        return this.inAppMeetingStore?.isDifferentMeetingOpen(meetingId) ?? false;
    }

    updateAppointmentDetails() {
        this.loadAppointmentDetails();
    }
    //#endregion

    //#region Load Appointment Details
    async loadAppointmentDetails() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            await this.fetchAndUpdateAppointmentDetails(true);
            runInAction(() => {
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

    /** Recursively sorts object keys for consistent JSON serialization */
    private sortObjectKeys(obj: unknown): unknown {
        if (obj === null || typeof obj !== 'object') {
            return obj;
        }
        if (Array.isArray(obj)) {
            return obj.map(item => this.sortObjectKeys(item));
        }
        const sortedObj: Record<string, unknown> = {};
        const sortedKeys = Object.keys(obj).sort();
        for (const key of sortedKeys) {
            sortedObj[key] = this.sortObjectKeys((obj as Record<string, unknown>)[key]);
        }
        return sortedObj;
    }

    /** Generates a SHA-256 hash from an object using Web Crypto API */
    private async generateObjectHash(obj: unknown): Promise<string> {
        const sortedObj = this.sortObjectKeys(obj);
        const jsonString = JSON.stringify(sortedObj);
        const encoder = new TextEncoder();
        const data = encoder.encode(jsonString);
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    }

    private async fetchAndUpdateAppointmentDetails(shouldUpdateDataState: boolean) {
        logger.debug({
            "STATE_WHEN": "BEFORE FETCHING FROM SERVER",
            "Current Appoinment Details": JSON.stringify(this._apptDetails),
            "Old Hash": this._lastDataHash,
        });
        const details = (await getApptDetails(this.apptId)).getOrThrow();
        const computedStatus = computeApptComputedStatus(details.status, details.slotInfo.isHoldExpired === true, details.isExpired);
        let computedApptPaymentStatus: ApptComputedPaymentStatus;
        let computedApptPaymentStatusCategory: ApptComputedPaymentStatusCategory;
        if (details.isFreeAppointment) {
            computedApptPaymentStatus = ApptComputedPaymentStatus.FREE;
            computedApptPaymentStatusCategory = ApptComputedPaymentStatusCategory.FREE;
        }
        else {
            const paymentInfo: ApptPaymentInfo = details.paymentInfo!;
            computedApptPaymentStatus = computeApptComputedPaymentStatus({
                isReceived: paymentInfo.isPaymentReceived,
                isApproved: paymentInfo.isPaymentApproved,
                isReceivedPostCancel: paymentInfo.isPaymentReceivedPostCancel,
                isHoldExpired: details.slotInfo.isHoldExpired,
                apptStatus: details.status
            });
            computedApptPaymentStatusCategory = getPaymentStatusCategory(computedApptPaymentStatus);
        }

        const newDataHash = await this.generateObjectHash({
            details,
            computedStatus,
            computedApptPaymentStatus,
            computedApptPaymentStatusCategory
        });
        logger.debug({
            "STATE_WHEN": "NEW DATA FETCHED FROM SERVER",
            "newHash": newDataHash,
            "Reschedule Appoinment Details": JSON.stringify(details),
        })

        if (this._lastDataHash !== newDataHash) {
            this._lastDataHash = newDataHash;
            if (shouldUpdateDataState) {
                runInAction(() => {
                    this.initDataState = DataState.loading();
                });
            }
            runInAction(() => {
                this._apptDetails = details;
                this._computedApptStatus = computedStatus;
                this._computedPaymentStatus = computedApptPaymentStatus;
                this._computedPaymentStatusCategory = computedApptPaymentStatusCategory;
                if (shouldUpdateDataState) {
                    this.initDataState = DataState.data(undefined);
                }
            });
        }
    }
    //#endregion

    //#region Polling
    private startPolling() {
        this._pollingTimer = setInterval(() => {
            this.refreshAppointmentDetailsSilently();
        }, APPT_DETAILS_POLLING_INTERVAL);
    }

    private stopPolling() {
        if (this._pollingTimer) {
            clearInterval(this._pollingTimer);
            this._pollingTimer = null;
        }
    }

    private async refreshAppointmentDetailsSilently() {
        try {
            await this.fetchAndUpdateAppointmentDetails(/* shouldUpdateDataState */ true);
        }
        catch (error) {
            console.error("Error refreshing appointment details:", error);
        }
    }
    //#endregion

    //#region Actions

    /**
     * Handles the primary meeting action based on the current meeting state.
     *
     * This is the main entry point for the meeting button on appointment cards.
     * The action taken depends on the {@link meetingPrimaryState}:
     *
     * - **"join"**: Attempts to join the meeting. If another meeting is open,
     *   shows a confirmation toast via {@link requestConfirmedMeetingSwitch}
     * - **"maximize" / "inProgress"**: Maximizes the in-app meeting window
     *
     * @see meetingPrimaryState
     * @see isAnotherMeetingOpenInApp
     * @see requestConfirmedMeetingSwitch
     */
    handleMeetingPrimaryAction() {
        if (!this.inAppMeetingStore) return;

        if (this.meetingPrimaryState !== "join") {
            this.inAppMeetingStore.maximize();
            return;
        }

        const meetingDetails = this.apptDetails.meetingDetails;
        if (!meetingDetails) return;

        const participant = meetingDetails.participants.find(
            (p) => p.userType !== null && p.userType.isStaff && !!p.password
        );
        if (!participant || !participant.password) return;

        const targetJoinParams = {
            meetingLink: meetingDetails.apptMeetingId,
            participantId: participant.meetingParticipantId,
            password: participant.password
        };

        if (this.isAnotherMeetingOpenInApp) {
            requestConfirmedMeetingSwitch({
                t: this.t,
                inAppStore: this.inAppMeetingStore,
                targetJoinParams,
            });
            return;
        }

        this.inAppMeetingStore.joinMeeting(targetJoinParams);
    }

    viewVisit() {
        if (this.apptDetails.visitInfo) {
            this.setVisitDetailsDialogOpen(true);
        }
    }

    goToReportsRoute() {
        if (this.actor.isStaff) {
            this.navigate(buildRouteUrl(adminAppointmentReportUploadRoute, {
                pathParams: { apptId: this.apptId }
            }));
        } else {
            this.navigate(buildRouteUrl(PatientUploadReportsRoute, {
                pathParams: { apptId: this.apptId }
            }));
        }
    }
    //#endregion
}
//#endregion
