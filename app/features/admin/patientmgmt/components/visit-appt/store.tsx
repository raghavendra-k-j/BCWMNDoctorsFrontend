import type { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { ActiveMeetingFetchPurpose } from "@/domain/appt/models/active-meeting-fetch-purpose";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import type { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { getApptDetails } from "@/domain/appt/services/apptmgmt-service";
import { getActiveMeeting } from "@/domain/appt/services/meeting-service";
import type { MedicalRecordListItem } from "@/domain/medical-records/models/medical-records-query-models";
import { queryMedicalRecords } from "@/domain/medical-records/services/medical-records-service";
import { DEFAULT_LARGE_DATASET_PAGE_SIZE, DEFAULT_PAGE_NUMBER } from "@/features/shared/const/pagination-const";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { NoLinkedApptContext, VisitApptViewState } from "./models";

export const VisitApptContext = createContext<VisitApptStore | null>(null);
export const useVisitApptStore = () => {
    const context = useContext(VisitApptContext);
    if (!context) {
        throw new Error("useVisitApptStore must be used within a VisitApptContext.Provider");
    }
    return context;
}

export class VisitApptStore {

    readonly patientId: string;
    readonly visitInternalCategory: VisitInternalCategory;
    readonly visitId: string | null;
    readonly isCreate: boolean;

    viewState: VisitApptViewState = VisitApptViewState.INIT;
    autoFetcherState: DataState<void> = DataState.init();
    lastVisitApptLoadState: DataState<void> = DataState.init();
    manualApptLoadState: DataState<void> = DataState.init();
    medicalRecordsState: DataState<MedicalRecordListItem[]> = DataState.init();

    _apptDetails: ApptDetails | null = null;
    _isUnlinkable: boolean = false;
    _noLinkedApptContext: NoLinkedApptContext | null = null;

    completeApptOnSave: boolean = false;



    constructor({ patientId, visitInternalCategory, visitId }: { patientId: string, visitInternalCategory: VisitInternalCategory, visitId: string | null }) {
        this.patientId = patientId;
        this.visitInternalCategory = visitInternalCategory;
        this.visitId = visitId;
        this.isCreate = visitId === null;
        makeObservable<VisitApptStore, "_apptDetails" | "_isUnlinkable" | "_noLinkedApptContext">(this, {
            viewState: observable.ref,
            autoFetcherState: observable.ref,
            lastVisitApptLoadState: observable.ref,
            manualApptLoadState: observable.ref,
            medicalRecordsState: observable.ref,
            _apptDetails: observable.ref,
            _isUnlinkable: observable,
            _noLinkedApptContext: observable.ref,
            completeApptOnSave: observable,
            setCompleteApptOnSave: action,
        });
    }

    mount() {
        if (this.isCreate) {
            this.tryAutoFetchCurrentMeetingAppt();
        }
    }

    unmount() {

    }

    setCompleteApptOnSave(complete: boolean) {
        this.completeApptOnSave = complete;
    }


    get isUpdate() {
        return !this.isCreate;
    }

    get optApptDetails(): ApptDetails | null {
        return this._apptDetails;
    }

    get apptDetails(): ApptDetails {
        if (!this._apptDetails) {
            throw new Error("ApptDetails is not initialized");
        }
        return this._apptDetails;
    }

    get isUnlinkable(): boolean {
        return this._isUnlinkable;
    }

    get noLinkedApptContext(): NoLinkedApptContext | null {
        return this._noLinkedApptContext;
    }

    /**
     * Check if the current appointment has an active meeting
     * Returns true if meetingDetails exists (not null)
     */
    get hasActiveMeeting(): boolean {
        return this._apptDetails?.meetingDetails !== null && this._apptDetails?.meetingDetails !== undefined;
    }

    // Set the appoinment details and update the view state
    // If not unlinkable, then it can not be unlinked from the current visit
    private setApptDetails(apptDetails: ApptDetails, isUnlinkable: boolean) {
        runInAction(() => {
            this._apptDetails = apptDetails;
            this._isUnlinkable = isUnlinkable;
            this._noLinkedApptContext = null;
            this.completeApptOnSave = false;
            this.viewState = VisitApptViewState.APPT_DETAILS_VIEW;
        });
    }


    // Set the view state to no linked appoinment found
    public setNoLinkedApptFound(context: NoLinkedApptContext) {
        runInAction(() => {
            this.viewState = VisitApptViewState.NO_LINKED_APPT_FOUND;
            this._apptDetails = null;
            this._isUnlinkable = false;
            this._noLinkedApptContext = context;
            this.completeApptOnSave = false;
        });
    }


    // Try to auto fetch the appoinment details from ongoing meeting
    public async tryAutoFetchCurrentMeetingAppt() {
        try {
            runInAction(() => {
                this.viewState = VisitApptViewState.AUTO_FETCH_VIEW;
                this.autoFetcherState = DataState.loading();
                this._apptDetails = null;
                this._noLinkedApptContext = null;
            });
            const apptDetails = (await this.getNotLinkedApptFromActiveMeeting()).getOrThrow();
            if (apptDetails) {
                this.setApptDetails(apptDetails, true);
            }
            else {
                const context = await this.determineNoApptContextFromMeeting();
                this.setNoLinkedApptFound(context);
                runInAction(() => {
                    this.autoFetcherState = DataState.data(undefined);
                });
            }
        }
        catch (e) {
            logger.error("Failed to load linked appoinment details", e);
            const appError = toAppError(e);
            runInAction(() => {
                this.autoFetcherState = DataState.error(appError);
            });
        }
    }



    // Get the not linked appoinment from the active meeting
    // Used for getting the appoinemtn details from the ongoing meeting for online appoinments
    private async getNotLinkedApptFromActiveMeeting(): Promise<ResEither<AppError, ApptDetails | null>> {
        try {
            const activeMeeting = (await getActiveMeeting(ActiveMeetingFetchPurpose.ACTIVE_MEETING)).getOrThrow();
            if (activeMeeting == null) {
                // No Active Meeting, No Appointment
                return ResEither.data(null);
            }
            const apptDetails = (await getApptDetails(activeMeeting.apptId)).getOrThrow();
            if (apptDetails.patientInfo.patientId === this.patientId && apptDetails.visitInfo === null) {
                // Found and it is for this patient and not linked to any visits yet
                return ResEither.data(apptDetails);
            }
            // Found but it is not for this patient or it is already linked to a visit
            return ResEither.data(null);
        }
        catch (e) {
            logger.debug("Failed to load linked appoinment details", e);
            const appError = toAppError(e);
            return ResEither.error(appError);
        }
    }

    // Determines the context for why no appointment was found during auto-fetch
    private async determineNoApptContextFromMeeting(): Promise<NoLinkedApptContext> {
        try {
            const activeMeeting = (await getActiveMeeting(ActiveMeetingFetchPurpose.ACTIVE_MEETING)).getOrThrow();
            if (activeMeeting == null) {
                return NoLinkedApptContext.NO_ACTIVE_MEETING;
            }
            const apptDetails = (await getApptDetails(activeMeeting.apptId)).getOrThrow();

            if (apptDetails.patientInfo.patientId !== this.patientId) {
                return NoLinkedApptContext.MEETING_PATIENT_MISMATCH;
            }
            if (apptDetails.visitInfo !== null) {
                return NoLinkedApptContext.MEETING_ALREADY_LINKED;
            }
        }
        catch (e) {
            logger.debug("Error determining no appt context from meeting", e);
        }
        return NoLinkedApptContext.NO_ACTIVE_MEETING;
    }


    // Handles loading of the appoinment details when visit loaded
    public async onVisitDetailsLoaded(apptId: string | null) {
        if (apptId === null) {
            // No appId, No Linked Appt
            this.setNoLinkedApptFound(NoLinkedApptContext.VISIT_HAS_NO_APPT);
            return;
        }
        try {
            runInAction(() => {
                this.viewState = VisitApptViewState.LOADING_LAST_VISIT_APPT;
                this.lastVisitApptLoadState = DataState.loading();
            });
            const apptDetails = (await getApptDetails(apptId)).getOrThrow();
            runInAction(() => {
                this.lastVisitApptLoadState = DataState.data(undefined);
                this.setApptDetails(apptDetails, false);
            });
        }
        catch (e) {
            logger.error("Failed to load last visit appoinment details", e);
            const appError = toAppError(e);
            runInAction(() => {
                this.lastVisitApptLoadState = DataState.error(appError);
            });
        }
    }


    public async handleLoadApptDetailsManually(apptId: string) {
        try {
            runInAction(() => {
                this.viewState = VisitApptViewState.LOADING_MANUAL_APPT;
                this.manualApptLoadState = DataState.loading();
                this._noLinkedApptContext = null;
            });
            const apptDetails = (await getApptDetails(apptId)).getOrThrow();
            runInAction(() => {
                this.manualApptLoadState = DataState.data(undefined);
                this.setApptDetails(apptDetails, true);
            });
        }
        catch (e) {
            logger.error("Failed to load last visit appoinment details", e);
            const appError = toAppError(e);
            runInAction(() => {
                this.manualApptLoadState = DataState.error(appError);
                // Revert to SELECT_APPT_MANUALLY so the UI shows the form with the error
                this.viewState = VisitApptViewState.SELECT_APPT_MANUALLY;
            });
        }
    }

    //#region Public Methods for UI Actions

    public setSelectApptManually() {
        runInAction(() => {
            this.viewState = VisitApptViewState.SELECT_APPT_MANUALLY;
            this._noLinkedApptContext = null;
            // Clear any previous manual load error
            this.manualApptLoadState = DataState.init();
        });
    }

    public async handleUnlinkAppointment(): Promise<void> {
        if (!this.isUnlinkable) {
            throw new Error("Cannot unlink: appointment is not unlinkable");
        }
        runInAction(() => {
            this._apptDetails = null;
            this._isUnlinkable = false;
            this.viewState = VisitApptViewState.NO_LINKED_APPT_FOUND;
            this._noLinkedApptContext = NoLinkedApptContext.MANUALLY_UNLINKED;
        });
        logger.debug("Appointment unlinked successfully");
    }

    //#endregion

    //#region Medical Records

    async loadMedicalRecords(apptId: string) {
        if (this.medicalRecordsState.isLoading) return;
        if (!apptId) return;
        try {
            runInAction(() => {
                this.medicalRecordsState = DataState.loading();
            });
            //TODO: Add Ignore Pagination param instead of using pageNumber and pageSize
            const result = (await queryMedicalRecords({ apptId, pageNumber: DEFAULT_PAGE_NUMBER, pageSize: DEFAULT_LARGE_DATASET_PAGE_SIZE })).getOrThrow();
            runInAction(() => {
                this.medicalRecordsState = DataState.data(result.content);
            });
        }
        catch (error) {
            logger.error("Failed to load medical records", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.medicalRecordsState = DataState.error(appError);
            });
        }
    }

    async refreshMedicalRecords(apptId: string) {
        if (!apptId) return;
        runInAction(() => {
            this.medicalRecordsState = DataState.loading();
        });
        try {
            //TODO: Add Ignore Pagination param instead of using pageNumber and pageSize
            const result = (await queryMedicalRecords({ apptId, pageNumber: DEFAULT_PAGE_NUMBER, pageSize: DEFAULT_LARGE_DATASET_PAGE_SIZE })).getOrThrow();
            runInAction(() => {
                this.medicalRecordsState = DataState.data(result.content);
            });
        }
        catch (error) {
            logger.error("Failed to refresh medical records", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.medicalRecordsState = DataState.error(appError);
            });
        }
    }

    //#endregion
}
