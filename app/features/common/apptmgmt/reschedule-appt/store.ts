import { toAppError } from "@/core/error/app-error-factory";
import { formatDateTime } from "@/core/utils/date-fmt";
import { logger } from "@/core/utils/logger";
import { type ApptSchedulingPolicy } from "@/domain/appt/models/appt-configurations";
import { type ApptDetails } from "@/domain/appt/models/appt-details";
import type { DoctorSlotListItem, SlotInfo } from "@/domain/appt/models/doctor-slot";
import type { QueryDoctorSlotsReq } from "@/domain/appt/models/query-doctor-slots-models";
import { getApptDetails, getApptSchedulingPolicy, queryAppointmentsAvailabilitySearch, rescheduleAppointment } from "@/domain/appt/services/apptmgmt-service";
import { checkRescheduleEligibility } from "@/domain/appt/utils/appt-helpers";
import { PagedRes } from "@/domain/common/models/paged-res";
import { buildStringValidator } from "@/domain/validation/common-validations";
import type { SelectedSlot } from "@/features/common/apptmgmt/models/selected-slot";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { debounce, type DebouncedFn } from "@/features/shared/utils/debounce";
import { humanReadableMinutes } from "@/features/shared/utils/time-format";
import { errorToast, successToast } from "@/ui/components/toast";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import { addDays, startOfDay } from "date-fns";
import type { TFunction } from "i18next";
import { action, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";


//#region Types and Enums
export enum RescheduleStep {
    SELECT_SLOT,
    CONFIRM,
}

export type RescheduleApptStoreProps = {
    t: TFunction;
    apptId: string;
    onApptRescheduled: () => void;
    onClose: () => void;
}
//#endregion


//#region Context and Hooks
export const RescheduleApptContext = createContext<RescheduleApptStore | null>(null);
export const useRescheduleApptStore = () => {
    const store = useContext(RescheduleApptContext);
    if (!store) {
        throw new Error("useRescheduleApptStore must be used within a RescheduleApptContext.Provider");
    }
    return store;
};
//#endregion


//#region Store
export class RescheduleApptStore {

    //#region Properties
    t: TFunction;
    apptId: string;
    onApptRescheduled: () => void;
    onClose: () => void;

    currentStep: RescheduleStep = RescheduleStep.SELECT_SLOT;

    _schedulingPolicy: ApptSchedulingPolicy | null = null;
    _apptDetails: ApptDetails | null = null;

    // Slot selection state
    form = new FieldsController();

    apptDate: Date = new Date();
    selectedSlot: SelectedSlot | null = null;
    reason: FieldState<string>;

    searchQuery: string = '';
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;

    initDataState: DataState<undefined> = DataState.init();
    slotsListState: DataState<PagedRes<DoctorSlotListItem>> = DataState.init();
    rescheduleState: DataState<void> = DataState.init();

    private debouncedLoadSlots: DebouncedFn | null = null;
    //#endregion


    //#region Constructor
    constructor(props: RescheduleApptStoreProps) {
        this.t = props.t;
        this.apptId = props.apptId;
        this.onApptRescheduled = props.onApptRescheduled;
        this.onClose = props.onClose;
        makeObservable(this, {
            currentStep: observable.ref,

            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            changeSearchQuery: action,
            changePage: action,
            changePageSize: action,

            apptDate: observable.ref,
            setApptDate: action,
            selectedSlot: observable.ref,
            setSelectedSlot: action,

            gotoConfirmStep: action,
            gotoSelectSlotStep: action,

            initDataState: observable.ref,
            slotsListState: observable.ref,
            rescheduleState: observable.ref,
        });
        
        // Register reason field with form controller and assign to this.reason
        this.reason = this.form.field<string>("reason", "", { 
            validator: buildStringValidator({ required: () => true, maxLength: 255 }) 
        });
    }
    //#endregion


    //#region Lifecycle
    mount() {
        this.debouncedLoadSlots = debounce({ callback: () => this.loadDoctors() });
        if (this.initDataState.isInit) {
            this.loadInitData();
        }
    }

    unmount() {
        if (this.debouncedLoadSlots) {
            this.debouncedLoadSlots.cancel();
            this.debouncedLoadSlots = null;
        }
    }
    //#endregion


    //#region Common Getters
    get details(): ApptDetails {
        return this._apptDetails!;
    }

    get shedulingPolicy(): ApptSchedulingPolicy {
        return this._schedulingPolicy!;
    }

    get slotsQueryRes(): PagedRes<DoctorSlotListItem> {
        return this.slotsListState.value!;
    }

    get doctorList(): DoctorSlotListItem[] {
        return this.slotsQueryRes.content;
    }

    get hasSearchOrFilters(): boolean {
        return this.searchQuery.trim() !== '';
    }

    //#endregion


    //#region Reschedule Validation
    /**
     * Gets the reschedule eligibility result using the centralized helper.
     */
    private get _rescheduleEligibility() {
        if (!this._apptDetails || !this._schedulingPolicy) {
            return null;
        }
        return checkRescheduleEligibility(
            this._apptDetails.status,
            this._apptDetails.slotInfo.startsAt,
            this._schedulingPolicy.rescheduleMinLeadTimeMinutes
        );
    }

    /**
     * Returns true if rescheduling is allowed (both status and time window checks pass).
     */
    get canReschedule(): boolean {
        const eligibility = this._rescheduleEligibility;
        return eligibility?.canReschedule ?? false;
    }

    /**
     * Returns the reason why rescheduling is blocked, or null if rescheduling is allowed.
     * Shows the deadline time when the rescheduling window closed.
     */
    get rescheduleBlockedReason(): string | null {
        if (!this._apptDetails || !this._schedulingPolicy) {
            return null;
        }

        const eligibility = this._rescheduleEligibility;
        if (!eligibility || eligibility.canReschedule) {
            return null;
        }

        if (eligibility.blockedReason === 'status') {
            const status = this._apptDetails.status;
            return this.t('reschedule.blocked.invalidStatus', { status: status.label });
        }

        if (eligibility.blockedReason === 'window') {
            const leadTimeMinutes = this._schedulingPolicy.rescheduleMinLeadTimeMinutes;
            const appointmentStart = this._apptDetails.slotInfo.startsAt;

            // Calculate deadline:
            // - leadTimeMinutes === 0: deadline = appointment start time
            // - leadTimeMinutes > 0: deadline = appointment start - leadTimeMinutes
            const deadlineMs = leadTimeMinutes * 60 * 1000;
            const deadline = new Date(appointmentStart.getTime() - deadlineMs);
            const deadlineTime = formatDateTime(deadline);

            return this.t('reschedule.blocked.deadlinePassed', { deadlineTime });
        }

        return null;
    }

    /**
     * Returns a human-readable notice message about the minimum lead time for rescheduling.
     * Returns empty string if lead time is 0 (no restriction).
     * Example: "Rescheduling is only allowed at least 1 day before the appointment."
     */
    get rescheduleNoticeMessage(): string {
        if (!this._schedulingPolicy) {
            return '';
        }
        const leadTimeMinutes = this._schedulingPolicy.rescheduleMinLeadTimeMinutes;

        // Don't show notice if there's no lead time restriction
        if (leadTimeMinutes <= 0) {
            return '';
        }

        const humanReadableTime = humanReadableMinutes(leadTimeMinutes);
        return this.t('reschedule.notice.leadtime', { time: humanReadableTime });
    }
    //#endregion


    //#region Navigation
    gotoConfirmStep() {
        if (!this.selectedSlot) {
            return;
        }
        this.currentStep = RescheduleStep.CONFIRM;
    }

    get canGoToConfirmStep(): boolean {
        return this.selectedSlot !== null;
    }

    gotoSelectSlotStep(): void {
        this.currentStep = RescheduleStep.SELECT_SLOT;
    }
    //#endregion


    //#region Init Data Loading
    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            const [apptDetailsRes, apptConfigurationsRes] = await Promise.all([
                getApptDetails(this.apptId),
                getApptSchedulingPolicy()
            ]);
            this._apptDetails = apptDetailsRes.getOrThrow();
            this._schedulingPolicy = apptConfigurationsRes.getOrThrow();
            await this.loadDoctors();
            runInAction(() => {
                this.initDataState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("Error loading appointment details", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initDataState = DataState.error(appError);
            });
        }
    }
    //#endregion



    //#region Set Appointment Date
    setApptDate(date: Date | null) {
        logger.debug("setApptDate: input", date);
        const todayDate = startOfDay(new Date());
        const picked = date ? startOfDay(date) : todayDate;
        this.apptDate = picked;
        logger.debug("setApptDate: output", this.apptDate);
        this.selectedSlot = null;
        this.loadDoctors();
    }
    //#endregion

    setSelectedSlot(item: DoctorSlotListItem, slot: SlotInfo) {
        if (this.selectedSlot && this.selectedSlot.doctor.doctorId === item.doctor.doctorId && this.selectedSlot.slot.slotId === slot.slotId) {
            this.selectedSlot = null;
        } else {
            this.selectedSlot = { doctor: item.doctor, slot };
        }
    }

    isSelectedSlot(item: DoctorSlotListItem, slot: SlotInfo) {
        if (!this.selectedSlot) {
            return false;
        }
        return this.selectedSlot.doctor.doctorId === item.doctor.doctorId && this.selectedSlot.slot.slotId === slot.slotId;
    }

    isSelectedDoctor(item: DoctorSlotListItem) {
        if (!this.selectedSlot) {
            return false;
        }
        return this.selectedSlot.doctor.doctorId === item.doctor.doctorId;
    }

    changeSearchQuery(query: string) {
        this.searchQuery = query;
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.debouncedLoadSlots?.();
    }

    changePageSize(pageSize: number) {
        this.pageSize = pageSize;
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadDoctors();
    }

    changePage(page: number) {
        this.currentPage = page;
        this.loadDoctors();
    }

    async loadDoctors() {
        if (!this.apptDate) {
            logger.debug("loadDoctors: apptDate is null");
            return;
        }
        try {
            runInAction(() => {
                this.slotsListState = DataState.loading();
            });
            const startsAt = startOfDay(this.apptDate);
            const endsAt = addDays(startsAt, 1);
            const req: QueryDoctorSlotsReq = {
                searchQuery: this.searchQuery,
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
                startsAt: startsAt,
                endsAt: endsAt,
                isReschedule: true,
            };
            const res = (await queryAppointmentsAvailabilitySearch(req)).getOrThrow();
            runInAction(() => {
                this.slotsListState = DataState.data(res);
            });
        }
        catch (error) {
            logger.error("Error loading doctors", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.slotsListState = DataState.error(appError);
            });
        }
    }



    //#region Reschedule Appointment
    async rescheduleAppointment() {
        try {
            logger.debug("Rescheduling appointment");
            const isValid = this.form.validateForm();
            if (!isValid) {
                logger.debug("Form is not valid");
                return;
            }
            runInAction(() => {
                this.rescheduleState = DataState.loading();
            });

            const req = {
                newSlotId: this.selectedSlot!.slot.slotId,
                rescheduleReason: this.reason.value,
            };
            const res = (await rescheduleAppointment(this.apptId, req)).getOrThrow();
            runInAction(() => {
                this.rescheduleState = DataState.data(undefined);
            });
            successToast(this.t('reschedule.success.rescheduled'));
            this.onApptRescheduled();
        }
        catch (error) {
            logger.error("Failed to reschedule appointment", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.rescheduleState = DataState.error(appError);
            });
            errorToast(appError.message, {
                description: appError.description,
            });
        }
    }
    //#endregion

}
//#endregion