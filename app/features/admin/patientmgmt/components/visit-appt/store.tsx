import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import type { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { getApptDetails } from "@/domain/appt/services/apptmgmt-service";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";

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

    apptDetailsLoadState: DataState<void> = DataState.init();
    private _apptDetails: ApptDetails | null = null;


    constructor({patientId, visitInternalCategory, visitId}: {patientId: string, visitInternalCategory: VisitInternalCategory, visitId: string | null}) {
        this.patientId = patientId;
        this.visitInternalCategory = visitInternalCategory;
        this.visitId = visitId;
        this.isCreate = visitId === null;
        makeObservable<VisitApptStore, "_apptDetails">(this, {
            _apptDetails: observable,
            apptDetailsLoadState: observable.ref,
        });
    }

    mount() {
        if(this.isCreate) {
            this.tryAutoFetchCurrentMeetingAppt();
        }
        else {
            
        }
    }

    unmount() {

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

    private async loadApptDetails(apptId: string) {
        try {
            this.apptDetailsLoadState = DataState.loading();
            const apptDetails = (await getApptDetails(apptId)).getOrThrow();
            runInAction(() => {
                this._apptDetails = apptDetails;
                this.apptDetailsLoadState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("Failed to load appoinment details", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.apptDetailsLoadState = DataState.error(appError);
            });
        }
    }

    private async setApptDetails(apptDetails: ApptDetails) {
        runInAction(() => {
            this._apptDetails = apptDetails;
            this.apptDetailsLoadState = DataState.data(undefined);
        });
    }

    private async tryAutoFetchCurrentMeetingAppt() {
        
    }

}