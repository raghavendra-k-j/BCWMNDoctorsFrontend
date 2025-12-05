import { AppError } from "@/core/error/app-error";
import { formatDate } from "@/core/utils/date-fmt";
import { logger } from "@/core/utils/logger";
import { toUTCDate } from "@/core/utils/utc-date";
import { ApptDetails } from "@/domain/appt/models/appt-details";
import type { DoctorSlotListItem, SlotInfo, DoctorInfo } from "@/domain/appt/models/doctor-slot";
import type { QueryDoctorSlotsReq } from "@/domain/appt/models/query-doctor-slots-models";
import type { RescheduleReq } from "@/domain/appt/models/appt-upsert-models";
import { getApptDetails, queryDoctorSlots, rescheduleAppointment } from "@/domain/appt/services/apptmgmt-service";
import { debounce } from "@/features/shared/utils/debounce";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { action, makeObservable, observable, runInAction } from "mobx";
import type { SelectedSlot } from "../models/selected-slot";
import { RescheduleStep } from "./reshedule-step";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { toast } from "@/ui/components/toast";
import { buildCancelReasonValidator } from "@/domain/validation/appointment-validations";
import { PagedRes } from "@/domain/common/models/paged-res";

export type RescheduleAppointmentStoreProps = {
    appointmentId: number;
    onAppointmentRescheduled: () => void;
    onClose: () => void;
}

export class RescheduleAppointmentStore {

    appointmentId: number;
    onAppointmentRescheduled: () => void;
    onClose: () => void;

    currentStep: RescheduleStep = RescheduleStep.SELECT_SLOT;

    _appointmentDetails: ApptDetails | null = null;
    initDataState: DataState<undefined> = DataState.init();

    // Slot selection state
    appointmentDate: Date = new Date();
    selectedSlot: SelectedSlot | null = null;
    searchQuery: string = '';
    currentPage: number = 1;
    pageSize: number = 10;
    slotsListState: DataState<PagedRes<DoctorSlotListItem>> = DataState.init();
    reason = new InputValue<string>('');

    rescheduleState: DataState<void> = DataState.init();

    private debouncedLoadSlots: () => void;

    constructor(props: RescheduleAppointmentStoreProps) {
        this.appointmentId = props.appointmentId;
        this.onAppointmentRescheduled = props.onAppointmentRescheduled;
        this.onClose = props.onClose;
        makeObservable(this, {
            initDataState: observable.ref,
            appointmentDate: observable.ref,
            selectedSlot: observable.ref,
            currentStep: observable.ref,
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            slotsListState: observable.ref,
            rescheduleState: observable.ref,

            changeSearchQuery: action,
            changePage: action,
            changePageSize: action,
            selectSlot: action,
        });
        this.debouncedLoadSlots = debounce({ callback: () => this.loadDoctors() });
        const cancelReasonValidator = buildCancelReasonValidator();
        this.reason.validator = (value) => cancelReasonValidator(value);
    }


    gotoConfirmStep() {
        if (!this.selectedSlot) {
            return;
        }
        runInAction(() => {
            this.currentStep = RescheduleStep.CONFIRM;
        });
    }

    get canGoToConfirmStep(): boolean {
        return this.selectedSlot !== null;
    }


    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            const detailsRes = (await getApptDetails(this.appointmentId.toString())).getOrThrow();

            this._appointmentDetails = detailsRes;
            runInAction(() => {
                this.appointmentDate = detailsRes.slotInfo.startsAt;
            });

            // Load slots for the appointment date
            await this.loadDoctors();

            runInAction(() => {
                this.initDataState = DataState.data(undefined);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.initDataState = DataState.error(appError);
            });
        }
    }

    get details(): ApptDetails {
        return this._appointmentDetails!;
    }

    get slotsQueryRes(): PagedRes<DoctorSlotListItem> {
        return this.slotsListState.value!;
    }

    get doctorList(): DoctorSlotListItem[] {
        return this.slotsQueryRes.content;
    }

    maxFutureDate(): Date {
        const base = new Date();
        base.setDate(base.getDate() + 7);
        return toUTCDate(base);
    }

    setDate(date: Date | null) {
        const today = toUTCDate(new Date());
        const picked = date ? toUTCDate(date) : today;

        if (picked < today) {
            toast.error("Appointment date cannot be in the past. Please select today or a future date.");
            return;
        }

        const maxDate = this.maxFutureDate();
        if (picked > maxDate) {
            toast.error(`Appointment date cannot be after ${formatDate(maxDate)}. Please select an available date.`);
            return;
        }

        runInAction(() => {
            this.appointmentDate = picked;
            this.selectedSlot = null;
        });
        this.loadDoctors();
    }

    selectSlot(item: DoctorSlotListItem, slot: SlotInfo) {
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
        this.currentPage = 1;
        this.debouncedLoadSlots();
    }

    changePageSize(pageSize: number) {
        this.pageSize = pageSize;
        this.currentPage = 1;
        this.loadDoctors();
    }

    changePage(page: number) {
        this.currentPage = page;
        this.loadDoctors();
    }

    async loadDoctors() {
        if (!this.appointmentDate) {
            return;
        }
        try {
            runInAction(() => {
                this.slotsListState = DataState.loading();
            });
            const req: QueryDoctorSlotsReq = {
                appointmentDate: this.appointmentDate,
                searchQuery: this.searchQuery,
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
            };
            const res = (await queryDoctorSlots(req)).getOrThrow();
            runInAction(() => {
                this.slotsListState = DataState.data(res);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.slotsListState = DataState.error(appError);
            });
        }
    }

    validateConfirmStep(): boolean {
        const fields = [this.reason];
        let isValid = validateInputValues(fields);
        if (!isValid) {
            return false;
        }
        return true;
    }

    async rescheduleAppointment() {
        try {
            if (!this.validateConfirmStep()) {
                return;
            }
            runInAction(() => {
                this.rescheduleState = DataState.loading();
            });
            const req: RescheduleReq = {
                appointmentId: this.appointmentId.toString(),
                reason: this.reason.value,
                slotId: this.selectedSlot!.slot.slotId,
            };
            const res = (await rescheduleAppointment(req)).getOrThrow();
            runInAction(() => {
                this.rescheduleState = DataState.data(undefined);
            });
            toast.success("Appointment rescheduled successfully.");
            this.onAppointmentRescheduled();
        }
        catch (error) {
            logger.error("Failed to reschedule appointment", error);
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.rescheduleState = DataState.error(appError);
            });
            toast.error(appError.message, {
                description: appError.description,
            });
        }
    }

    gotoSelectSlotStep(): void {
        runInAction(() => {
            this.currentStep = RescheduleStep.SELECT_SLOT;
        });
    }


}