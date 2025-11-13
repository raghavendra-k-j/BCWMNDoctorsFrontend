import { AppError } from "@/core/error/app-error";
import { formatDate } from "@/core/utils/date-fmt";
import { toUTCDate } from "@/core/utils/utc-date";
import { DoctorWithSlots, SlotItem } from "@/domain/appointment/models/doctor-slot";
import { GetDoctorSlotsReq, GetDoctorSlotsRes } from "@/domain/appointment/models/get-doctor-slots-models";
import { getDoctorSlots } from "@/domain/appointment/services/appointment-service";
import { PatientLookupItem } from "@/domain/patientmgmt/models/patient-lookup-item";
import { debounce } from "@/features/shared/utils/debounce";
import { DataState } from "@/ui/utils/data-state";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { toast } from "sonner";
import type { CreateAppointmentStore } from "../create/store";
import { CurrentAppointmentStepView } from "../models/create-appointment-view";
import type { SelectedSlot } from "../models/selected-slot";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";

export class SlotSelectStore {


    parentStore: CreateAppointmentStore;

    appointmentDate: Date = new Date();
    selectedPatient: PatientListItem | null = null;
    selectedSlot: SelectedSlot | null = null;

    searchQuery: string = '';
    currentPage: number = 1;
    pageSize: number = 5;

    slotsListState: DataState<GetDoctorSlotsRes> = DataState.init();
    isPatientDrawerOpen: boolean = false;

    private debouncedLoadSlots: () => void;

    constructor({ parentStore }: { parentStore: CreateAppointmentStore }) {
        this.parentStore = parentStore;
        makeObservable(this, {
            // Search and pagination
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,

            // Appointment date
            appointmentDate: observable.ref,

            // State
            slotsListState: observable.ref,
            selectedPatient: observable.ref,
            isPatientDrawerOpen: observable,
            selectedSlot: observable.ref,

            // Computed
            canGoToNextPage: computed,

            // Patient actions
            openPatientDrawer: action,
            closePatientDrawer: action,
            handlePatientDrawerOpenChange: action,

            // Slot action
            selectSlot: action,
        });
        this.debouncedLoadSlots = debounce({ callback: () => this.loadDoctors() });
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
        });
        this.loadDoctors();
    }

    get canGoToNextPage(): boolean {
        return this.selectedPatient !== null && this.selectedSlot !== null;
    }

    gotoNextPage(): void {
        if (!this.selectedPatient) return;
        if (!this.selectedSlot) return;
        this.parentStore.changeView(CurrentAppointmentStepView.CONSULATION_DETAILS);
    }

    get slotsQueryRes(): GetDoctorSlotsRes {
        return this.slotsListState.value!;
    }

    get doctorList(): DoctorWithSlots[] {
        return this.slotsQueryRes.items;
    }

    selectPatient(patient: PatientListItem | null) {
        this.selectedPatient = patient;
    }

    openPatientDrawer() {
        this.isPatientDrawerOpen = true;
    }

    closePatientDrawer() {
        this.isPatientDrawerOpen = false;
    }

    handlePatientDrawerOpenChange(open: boolean): void {
        this.isPatientDrawerOpen = open;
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

    gotoNextStep(): void {
        this.parentStore.changeView(CurrentAppointmentStepView.CONSULATION_DETAILS);
    }

}