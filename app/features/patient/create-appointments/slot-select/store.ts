import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { getApptTypes } from "@/domain/common/services/master-data-service";
import type { ApptType } from "@/domain/common/models/appt-type";
import type { DoctorSlotListItem, SlotInfo } from "@/domain/appt/models/doctor-slot";
import type { QueryDoctorSlotsReq } from "@/domain/appt/models/query-doctor-slots-models";
import { queryAppointmentsAvailabilitySearch } from "@/domain/appt/services/apptmgmt-service";
import type { PagedRes } from "@/domain/common/models/paged-res";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { DEFAULT_PAGE_NUMBER, DEFAULT_PAGE_SIZE } from "@/features/shared/const/pagination-const";
import { debounce, type DebouncedFn } from "@/features/shared/utils/debounce";
import { DataState } from "@/ui/utils/data-state";
import { addDays, startOfDay } from "date-fns";
import type { TFunction } from "i18next";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { CreateApptStepId, type CreateApptStore } from "../store";
import type { SelectedSlot } from "../../../admin/apptmgmt/models/selected-slot";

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

    // Selection Values
    apptDate: Date = new Date();
    selectedApptType: ApptType | null = null;
    selectedSlot: SelectedSlot | null = null;

    // The patient is the logged in user
    selectedPatient: PatientListItem | null = null;

    // Search and Pagination
    searchQuery: string = '';
    currentPage: number = DEFAULT_PAGE_NUMBER;
    pageSize: number = DEFAULT_PAGE_SIZE;

    // State
    doctorSlotsListState: DataState<PagedRes<DoctorSlotListItem>> = DataState.init();
    apptTypesState: DataState<ApptType[]> = DataState.init();

    private debouncedLoadSlots: DebouncedFn | null = null;

    constructor({ parentStore }: { parentStore: CreateApptStore }) {
        this.parentStore = parentStore;

        // Auto-select the patient from session
        const patientUser = this.parentStore.patientUser;
        this.selectedPatient = {
            patientId: patientUser.patientId,
            name: patientUser.fullName,
            email: patientUser.email,
            phone: patientUser.phone ?? '',
            profilePictureUrl: patientUser.profilePictureUrl,
            // These are dummy values for the rest of the PatientListItem fields as they might not be needed for display/creation in this context
            dob: new Date(),
            age: 0,
            facilityId: '',
            branchId: '',
            hospitalNo: '',
            hasRisks: false,
            isActive: true,
            createdAt: new Date(),
        };

        makeObservable(this, {
            // Search and pagination
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,
            hasSearchOrFilters: computed,

            // Date, Type and Slot Selection
            apptDate: observable.ref,
            selectedApptType: observable.ref,
            doctorSlotsListState: observable.ref,
            apptTypesState: observable.ref,
            selectedSlot: observable.ref,
            selectSlot: action,
            setDate: action,
            setApptType: action,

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
        if (this.apptTypesState.isInit) {
            this.loadApptTypes();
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

    //#region Data Loading
    async loadApptTypes() {
        try {
            runInAction(() => this.apptTypesState = DataState.loading());
            const res = await getApptTypes();
            const types = res.getOrThrow();
            runInAction(() => {
                this.apptTypesState = DataState.data(types);
                if (types.length > 0) {
                    this.selectedApptType = types[0];
                }
            });
        } catch (error) {
            runInAction(() => this.apptTypesState = DataState.error(toAppError(error)));
        }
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

    //#region Selection Handling
    setDate(date: Date | null) {
        const today = new Date();
        const picked = date ? date : today;
        this.apptDate = picked;
        this.loadDoctors();
    }

    setApptType(type: ApptType | null) {
        this.selectedApptType = type;
    }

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

    //#region Getters
    get slotsQueryRes(): PagedRes<DoctorSlotListItem> {
        return this.doctorSlotsListState.value!;
    }

    get doctorList(): DoctorSlotListItem[] {
        return this.slotsQueryRes?.content ?? [];
    }

    get hasSearchOrFilters() {
        return this.searchQuery.trim().length > 0;
    }

    get canGoToConsulationDetails(): boolean {
        return this.selectedPatient !== null && this.selectedSlot !== null && this.selectedApptType !== null;
    }
    //#endregion

    //#region Navigation
    gotoConsultationDetails(): void {
        if (!this.canGoToConsulationDetails) {
            return;
        }
        this.parentStore.changeStepView(CreateApptStepId.CONSULTATION_DETAILS);
    }
    //#endregion
}
//#endregion
