import { AppError } from "@/core/error/app-error";
import { DoctorWithSlots, SlotItem } from "@/domain/appointment/models/doctor-slot";
import { GetDoctorSlotsReq, GetDoctorSlotsRes } from "@/domain/appointment/models/get-doctor-slots-models";
import { getDoctorSlots } from "@/domain/appointment/services/appointment-service";
import { PatientLookupItem } from "@/domain/patientmgmt/models/patient-lookup-item";
import { debounce } from "@/features/shared/utils/debounce";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable, runInAction } from "mobx";
import { toast } from "sonner";
import type { SelectedSlot } from "../models/selected-slot";
import type { CreateAppointmentStore } from "../create/store";
import { CreateAppointmentView } from "../models/create-appointment-view";


export class SlotSelectStore {

    parentStore: CreateAppointmentStore;

    searchQuery: string = '';
    currentPage: number = 1;
    pageSize: number = 10;
    appointmentDate: Date = new Date();

    slotsListState: DataState<GetDoctorSlotsRes> = DataState.init();
    selectedPatient: PatientLookupItem | null = null;
    isPatientDrawerOpen: boolean = false;

    selectedSlot: SelectedSlot | null = null;

    private debouncedLoadSlots: () => void;

    constructor({ parentStore }: { parentStore: CreateAppointmentStore }) {
        this.parentStore = parentStore;
        makeObservable(this, {
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            appointmentDate: observable,
            slotsListState: observable.ref,
            selectedPatient: observable.ref,
            isPatientDrawerOpen: observable,
            selectedSlot: observable.ref,
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,
            setAppointmentDate: action,
            selectPatient: action,
            openPatientDrawer: action,
            closePatientDrawer: action,
            selectSlot: action,
            handlePatientDrawerOpenChange: action,
        });
        this.debouncedLoadSlots = debounce({ callback: () => this.loadDoctors() });
    }

    selectValidAppointmentDate(selectedDate: Date | null): Date {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const picked = selectedDate ? new Date(selectedDate) : today;
        picked.setHours(0, 0, 0, 0);
        if (picked < today) {
            toast.error("Appointment date cannot be in the past");
            return today;
        }
        return picked;
    }

    get slotsQueryRes(): GetDoctorSlotsRes | null {
        return this.slotsListState.value ?? null;
    }

    get doctorList(): DoctorWithSlots[] {
        return this.slotsQueryRes?.items ?? [];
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

    setAppointmentDate(date: Date) {
        this.appointmentDate = date;
        this.currentPage = 1;
        this.loadDoctors();
    }

    selectPatient(patient: PatientLookupItem | null) {
        this.selectedPatient = patient;
    }

    openPatientDrawer() {
        this.isPatientDrawerOpen = true;
    }

    closePatientDrawer() {
        this.isPatientDrawerOpen = false;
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


    handlePatientDrawerOpenChange(open: boolean): void {
        this.isPatientDrawerOpen = open;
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
        this.parentStore.changeView(CreateAppointmentView.CONSULATION_DETAILS);
    }

}