import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import { logger } from "@/core/utils/logger";
import { toUTCDate } from "@/core/utils/utc-date";
import { APPT_MAX_FUTURE_DAYS } from "@/domain/appt/const/appt-const";
import type { DoctorSlotListItem, SlotInfo } from "@/domain/appt/models/doctor-slot";
import type { QueryDoctorSlotsReq } from "@/domain/appt/models/query-doctor-slots-models";
import { queryDoctorSlots } from "@/domain/appt/services/apptmgmt-service";
import { ConsultationMode } from "@/domain/common/models/consulation-mode";
import type { PagedRes } from "@/domain/common/models/paged-res";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { debounce } from "@/features/shared/utils/debounce";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import type { TFunction } from "i18next";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { CreateApptStepId, type CreateApptStore } from "../create/store";
import type { SelectedSlot } from "../models/selected-slot";

//region Context and Hooks
export const SlotSelectContext = createContext<SlotSelectStore | null>(null);
export const useSlotSelectStore = () => {
    const store = useContext(SlotSelectContext);
    if (!store) {
        throw new Error("useSlotSelectStore must be used within a SlotSelectContext.Provider");
    }
    return store;
};
//endregion


//region Store
export class SlotSelectStore {


    t: TFunction;
    parentStore: CreateApptStore;

    // Selected Values
    appointmentDate: Date = new Date();
    selectedPatient: PatientListItem | null = null;
    selectedSlot: SelectedSlot | null = null;
    consultationMode: InputValue<ConsultationMode> = new InputValue(ConsultationMode.ONLINE);

    // Search and Pagination
    searchQuery: string = '';
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;

    // State
    doctorSlotsListState: DataState<PagedRes<DoctorSlotListItem>> = DataState.init();
    isPatientSelectorOpen: boolean = false;

    // Constraints
    readonly maxFutureDate: Date = this.computeMaxFutureDate();

    private debouncedLoadSlots: () => void;

    constructor({ t, parentStore }: { t: TFunction; parentStore: CreateApptStore }) {
        this.t = t;
        this.parentStore = parentStore;

        makeObservable(this, {

            // Search and pagination
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,

            // Date, Patient and Slot Selection
            appointmentDate: observable.ref,
            doctorSlotsListState: observable.ref,
            selectedPatient: observable.ref,
            isPatientSelectorOpen: observable,
            selectedSlot: observable.ref,
            consultationMode: observable.ref,
            selectSlot: action,
            setDate: action,
            selectPatient: action,
            setPatientSelectorOpen: action,

            // Navigation
            canGoToConsulationDetails: computed,
        });
        this.debouncedLoadSlots = debounce({ callback: () => this.loadDoctors() });
    }

    //region Date Handling
    private computeMaxFutureDate(): Date {
        const base = new Date();
        base.setDate(base.getDate() + APPT_MAX_FUTURE_DAYS);
        return toUTCDate(base);
    }


    setDate(date: Date | null) {
        const today = toUTCDate(new Date());
        const picked = date ? toUTCDate(date) : today;

        if (picked < today) {
            toast.error("Appointment date cannot be in the past. Please select today or a future date.");
            return;
        }

        const maxDate = this.maxFutureDate;
        if (picked > maxDate) {
            toast.error(`Appointment date cannot be after ${formatDate(maxDate)}. Please select an available date.`);
            return;
        }

        this.appointmentDate = picked;
        this.loadDoctors();
    }
    //endregion

    // region Patient Selection
    selectPatient(patient: PatientListItem | null) {
        this.selectedPatient = patient;
    }

    setPatientSelectorOpen(open: boolean) {
        this.isPatientSelectorOpen = open;
    }
    // endregion


    // Slot Selection
    selectSlot(item: DoctorSlotListItem, slot: SlotInfo) {
        if (this.isSlotSelected(item, slot)) {
            this.selectedSlot = null;
        }
        else {
            this.selectedSlot = { doctor: item.doctor, slot: slot };
        }
    }

    isSlotSelected(item: DoctorSlotListItem, slot: SlotInfo) {
        if (!this.selectedSlot) {
            return false;
        }
        return this.selectedSlot.doctor.doctorId === item.doctor.doctorId
            && this.selectedSlot.slot.slotId === slot.slotId;
    }

    isDoctorSelected(item: DoctorSlotListItem) {
        if (!this.selectedSlot) {
            return false;
        }
        return this.selectedSlot.doctor.doctorId === item.doctor.doctorId;
    }
    //endregion

    //region Search and Pagination
    changeSearchQuery(searchQuery: string) {
        this.searchQuery = searchQuery;
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.debouncedLoadSlots();
    }

    changePageSize(pageSize: number) {
        this.pageSize = pageSize;
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.loadDoctors();
    }

    changePage(pageNumber: number) {
        this.currentPage = pageNumber;
        this.loadDoctors();
    }
    //endregion

    //region Loading Slots
    get slotsQueryRes(): PagedRes<DoctorSlotListItem> {
        return this.doctorSlotsListState.value!;
    }

    get doctorList(): DoctorSlotListItem[] {
        return this.slotsQueryRes.content;
    }

    async loadDoctors() {
        if (!this.appointmentDate) {
            return;
        }
        try {
            runInAction(() => {
                this.doctorSlotsListState = DataState.loading();
            });
            const req: QueryDoctorSlotsReq = {
                appointmentDate: this.appointmentDate,
                searchQuery: this.searchQuery,
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
            };
            const res = (await queryDoctorSlots(req)).getOrThrow();
            runInAction(() => {
                this.doctorSlotsListState = DataState.data(res);
            });
        }
        catch (error) {
            logger.error("Error loading doctor slots:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.doctorSlotsListState = DataState.error(appError);
            });
        }
    }
    //endregion

    //region Navigation
    get canGoToConsulationDetails(): boolean {
        return this.selectedPatient !== null && this.selectedSlot !== null;
    }

    gotoConsultationDetails(): void {
        if (!this.selectedPatient) return;
        if (!this.selectedSlot) return;
        this.parentStore.changeStepView(CreateApptStepId.CONSULTATION_DETAILS);
    }
    //endregion
}