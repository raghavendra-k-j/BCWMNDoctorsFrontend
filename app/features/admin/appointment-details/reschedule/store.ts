import { AppError } from "@/core/error/app-error";
import { formatDate } from "@/core/utils/date-fmt";
import { logger } from "@/core/utils/logger";
import { toUTCDate } from "@/core/utils/utc-date";
import { AppointmentDetails } from "@/domain/appointment/models/appointment-details";
import { DoctorWithSlots, SlotItem } from "@/domain/appointment/models/doctor-slot";
import { GetDoctorSlotsReq, GetDoctorSlotsRes } from "@/domain/appointment/models/get-doctor-slots-models";
import { RescheduleReq } from "@/domain/appointment/models/reschedule-req";
import { getAppointmentDetailById, getDoctorSlots, rescheduleAppointment } from "@/domain/appointment/services/appointment-service";
import { debounce } from "@/features/shared/utils/debounce";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { action, makeObservable, observable, runInAction } from "mobx";
import type { SelectedSlot } from "../models/selected-slot";
import { RescheduleStep } from "./reshedule-step";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { toast } from "@/ui/components/toast";
import { validateCancelReason } from "@/domain/validation/appointment-validations";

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

    _appointmentDetails: AppointmentDetails | null = null;
    initDataState: DataState<undefined> = DataState.init();

    // Slot selection state
    appointmentDate: Date = new Date();
    selectedSlot: SelectedSlot | null = null;
    searchQuery: string = '';
    currentPage: number = 1;
    pageSize: number = 10;
    slotsListState: DataState<GetDoctorSlotsRes> = DataState.init();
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
        this.reason.validator = (value) => validateCancelReason(value);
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
            const detailsRes = (await getAppointmentDetailById(this.appointmentId)).getOrThrow();

            this._appointmentDetails = detailsRes;
            runInAction(() => {
                this.appointmentDate = detailsRes.appointmentSlot.date;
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

    get details(): AppointmentDetails {
        return this._appointmentDetails!;
    }

    get slotsQueryRes(): GetDoctorSlotsRes {
        return this.slotsListState.value!;
    }

    get doctorList(): DoctorWithSlots[] {
        return this.slotsQueryRes.items;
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

    selectSlot(item: DoctorWithSlots, slot: SlotItem) {
        if (this.selectedSlot && this.selectedSlot.item.doctor.id === item.doctor.id && this.selectedSlot.slot.id === slot.id) {
            this.selectedSlot = null;
        } else {
            this.selectedSlot = { item, slot };
        }
    }

    isSelectedSlot(item: DoctorWithSlots, slot: SlotItem) {
        if (!this.selectedSlot) {
            return false;
        }
        return this.selectedSlot.item.doctor.id === item.doctor.id && this.selectedSlot.slot.id === slot.id;
    }

    isSelectedDoctor(item: DoctorWithSlots) {
        if (!this.selectedSlot) {
            return false;
        }
        return this.selectedSlot.item.doctor.id === item.doctor.id;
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
            const req: GetDoctorSlotsReq = new GetDoctorSlotsReq({
                appointmentDate: this.appointmentDate,
                searchQuery: this.searchQuery,
                page: this.currentPage,
                pageSize: this.pageSize,
            });
            const res = (await getDoctorSlots(req)).getOrThrow();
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
            const req = new RescheduleReq({
                appointmentId: this.appointmentId,
                reason: this.reason.value,
                slotId: this.selectedSlot!.slot.id,
            });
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