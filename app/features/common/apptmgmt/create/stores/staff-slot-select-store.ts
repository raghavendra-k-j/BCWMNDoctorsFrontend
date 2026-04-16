import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import type { DoctorSlotListItem, SlotInfo } from "@/domain/appt/models/doctor-slot";
import type { QueryDoctorSlotsReq } from "@/domain/appt/models/query-doctor-slots-models";
import { getLastSuccessfulAppointment, queryAppointmentsAvailabilitySearch, verifySlotAvailability } from "@/domain/appt/services/apptmgmt-service";
import type { PagedRes } from "@/domain/common/models/paged-res";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import type { SelectedSlot } from "@/features/common/apptmgmt/models/selected-slot";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { debounce, type DebouncedFn } from "@/features/shared/utils/debounce";
import { errorToast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { addDays, isSameDay, startOfDay } from "date-fns";
import type { TFunction } from "i18next";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { CreateApptStepId, type CreateApptStore } from "../store";

//#region Context and Hooks
export const SlotSelectContext = createContext<SlotSelectStore | null>(null);
export const useSlotSelectStore = () => {
    const store = useContext(SlotSelectContext);
    if (!store) {
        throw new Error("useSlotSelectStore must be used within a SlotSelectContext.Provider");
    }
    return store;
};
//#endregion


//#region Store
export class SlotSelectStore {

    parentStore: CreateApptStore;

    // Selected Values
    apptDate: Date = new Date();
    selectedPatient: PatientListItem | null = null;
    selectedSlot: SelectedSlot | null = null;

    // Search and Pagination
    searchQuery: string = '';
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;

    // State
    doctorSlotsListState: DataState<PagedRes<DoctorSlotListItem>> = DataState.init();
    lastApptState: DataState<ApptDetails | null> = DataState.init();
    isPatientSelectModalOpen: boolean = false;
    isVerifyingSlot: boolean = false;

    private debouncedLoadSlots: DebouncedFn | null = null;

    constructor({ parentStore }: { parentStore: CreateApptStore }) {
        this.parentStore = parentStore;

        makeObservable(this, {

            // Search and pagination
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,
            hasSearchOrFilters: computed,

            // Date, Patient and Slot Selection
            apptDate: observable.ref,
            doctorSlotsListState: observable.ref,
            lastApptState: observable.ref,
            selectedPatient: observable.ref,
            isPatientSelectModalOpen: observable,
            selectedSlot: observable.ref,
            selectSlot: action,
            setDate: action,
            selectPatient: action,
            setPatientSelectModalOpen: action,
            loadLastAppointment: action,
            isVerifyingSlot: observable,

            // Navigation
            canGoToConsulationDetails: computed,
        });
    }

    //#region Lifecycle
    mount() {
        this.debouncedLoadSlots = debounce({ callback: () => this.loadDoctors() });
        if (this.doctorSlotsListState.isInit) {
            this.loadDoctors();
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
    get t(): TFunction {
        return this.parentStore.t;
    }
    //#endregion

    //#region Date Handling
    setDate(date: Date | null) {
        const today = new Date();
        const picked = date ? date : today;

        if (isSameDay(this.apptDate, picked)) {
            return;
        }

        this.apptDate = picked;
        this.selectedSlot = null;
        this.loadDoctors();
    }
    //#endregion

    //#region Patient Selection
    selectPatient(patient: PatientListItem | null) {
        this.selectedPatient = patient;
        // Load last appointment when a patient is selected
        if (patient) {
            this.loadLastAppointment();
        } else {
            // Clear last appointment when patient is deselected
            runInAction(() => {
                this.lastApptState = DataState.init();
            });
        }
    }

    setPatientSelectModalOpen(open: boolean) {
        this.isPatientSelectModalOpen = open;
    }


    
    /** Loads the last successful appointment for the selected patient */
    async loadLastAppointment() {
        if (!this.selectedPatient) {
            return;
        }
        try {
            runInAction(() => {
                this.lastApptState = DataState.loading();
            });
            const result = (await getLastSuccessfulAppointment(this.selectedPatient.patientId)).getOrThrow();
            runInAction(() => {
                this.lastApptState = DataState.data(result);
            });
        }
        catch (error) {
            logger.error("Error loading last appointment:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.lastApptState = DataState.error(appError);
            });
        }
    }
    //#endregion


    //#region Slot Selection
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
    //#endregion

    //#region Search and Pagination
    changeSearchQuery(searchQuery: string) {
        this.searchQuery = searchQuery;
        this.currentPage = DEFAULT_PAGE_NUMBER;
        this.debouncedLoadSlots?.();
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
    //#endregion

    //#region Loading Slots
    get slotsQueryRes(): PagedRes<DoctorSlotListItem> {
        return this.doctorSlotsListState.value!;
    }

    get doctorList(): DoctorSlotListItem[] {
        return this.slotsQueryRes.content;
    }

    get hasSearchOrFilters() {
        return this.searchQuery.trim().length > 0;
    }

    async loadDoctors() {
        if (!this.apptDate) {
            return;
        }
        try {
            runInAction(() => {
                this.doctorSlotsListState = DataState.loading();
            });
            const startsAt = startOfDay(this.apptDate);
            const endsAt = addDays(startsAt, 1);
            const req: QueryDoctorSlotsReq = {
                searchQuery: this.searchQuery,
                pageNumber: this.currentPage,
                pageSize: this.pageSize,
                startsAt: startsAt,
                endsAt: endsAt,
                isReschedule: false,
            };
            const res = (await queryAppointmentsAvailabilitySearch(req)).getOrThrow();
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
    //#endregion

    //#region Navigation
    get canGoToConsulationDetails(): boolean {
        return this.selectedPatient !== null && this.selectedSlot !== null;
    }

    async gotoConsultationDetails(): Promise<void> {
        if (!this.canGoToConsulationDetails) {
            return;
        }
        try {
            runInAction(() => this.isVerifyingSlot = true);
            const result = await verifySlotAvailability({
                slotId: this.selectedSlot!.slot.slotId,
                patientId: this.selectedPatient!.patientId,
            });
            const response = result.getOrThrow();
            if (!response.isAvailable) {
                errorToast(this.t('errors.slotNotAvailable'));
                return;
            }
            this.parentStore.changeStepView(CreateApptStepId.CONSULTATION_DETAILS);
        } catch (error) {
            const appError = toAppError(error);
            errorToast(appError.message, { description: appError.description });
        } finally {
            runInAction(() => this.isVerifyingSlot = false);
        }
    }
    //#endregion
}
//#endregion