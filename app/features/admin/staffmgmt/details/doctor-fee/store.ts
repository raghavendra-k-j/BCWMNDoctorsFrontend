import { toAppError } from "@/core/error/app-error-factory";
import type { CreateDoctorFeeReq } from "@/domain/usermgmt/models/create-doctor-fee-req";
import type { DoctorFeeListItem } from "@/domain/usermgmt/models/doctor-fee-list-item";
import { addDoctorFeeForDoctor, deactivateDoctorFee, listDoctorFees } from "@/domain/usermgmt/services/staffs-service";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";

// Context and Hooks
export const DoctorFeeListContext = createContext<DoctorFeeListStore | null>(null);
export function useDoctorFeeListStore() {
    const context = useContext(DoctorFeeListContext);
    if (!context) {
        throw new Error("useDoctorFeeListStore must be used within a DoctorFeeListContext.Provider");
    }
    return context;
}

export type DoctorFeeListStoreProps = {
    staffId: string;
    t: TFunction;
};

export class DoctorFeeListStore {
    // Props
    staffId: string;
    t: TFunction;

    // Search and filters
    searchQuery: string = "";
    isActiveFilter: boolean | null = null; // null: all

    // List state
    feesState: DataState<DoctorFeeListItem[]> = DataState.init();

    // Operation states
    addingFeeState: DataState<void> = DataState.init();
    deactivatingFeeId: string | null = null;
    deactivatingFeeState: DataState<void> = DataState.init();

    constructor({ staffId, t }: DoctorFeeListStoreProps) {
        this.staffId = staffId;
        this.t = t;
        makeObservable(this, {
            searchQuery: observable,
            isActiveFilter: observable,
            feesState: observable.ref,
            addingFeeState: observable.ref,
            deactivatingFeeId: observable,
            deactivatingFeeState: observable.ref,
            changeSearchQuery: action,
            changeIsActiveFilter: action,
            loadFees: action,
            addFee: action,
            setDeactivatingFee: action,
            deactivateFee: action,
        });
    }

    changeSearchQuery(value: string) {
        this.searchQuery = value;
        this.loadFees();
    }

    changeIsActiveFilter(value: boolean | null) {
        this.isActiveFilter = value;
        this.loadFees();
    }

    async loadFees() {
        try {
            runInAction(() => {
                this.feesState = DataState.loading();
            });
            const res = (await listDoctorFees(this.staffId)).getOrThrow();
            runInAction(() => {
                // Filter by search and isActive if requested
                let items = res;
                if (this.isActiveFilter !== null) {
                    items = items.filter(x => x.isActive === this.isActiveFilter);
                }
                if (this.searchQuery) {
                    const q = this.searchQuery.toLowerCase();
                    items = items.filter(x => x.feeType.toLowerCase().includes(q));
                }
                this.feesState = DataState.data(items);
            });
        }
        catch (error) {
            const appError = toAppError(error);
            runInAction(() => {
                this.feesState = DataState.error(appError);
            });
        }
    }

    async addFee(req: CreateDoctorFeeReq) {
        try {
            runInAction(() => { this.addingFeeState = DataState.loading(); });
            (await addDoctorFeeForDoctor(this.staffId, req)).getOrThrow();
            runInAction(() => { this.addingFeeState = DataState.data(undefined); });
            await this.loadFees();
        }
        catch (error) {
            const appError = toAppError(error);
            runInAction(() => { this.addingFeeState = DataState.error(appError); });
        }
    }

    setDeactivatingFee(feeId: string | null) {
        this.deactivatingFeeId = feeId;
    }

    async deactivateFee(feeId: string, reason: string) {
        try {
            runInAction(() => { this.deactivatingFeeState = DataState.loading(); });
            (await deactivateDoctorFee(feeId, reason)).getOrThrow();
            runInAction(() => { this.deactivatingFeeState = DataState.data(undefined); });
            // reload list
            await this.loadFees();
        }
        catch (error) {
            const appError = toAppError(error);
            runInAction(() => { this.deactivatingFeeState = DataState.error(appError); });
        }
    }
}

export default DoctorFeeListStore;
