import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import type { CreateApptReq } from "@/domain/appt/models/appt-upsert-models";
import { createAppointment } from "@/domain/appt/services/apptmgmt-service";
import { adminAppointmentDetailsRoute } from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { CreateApptStepId, type CreateApptStore } from "../create/store";

//region Context and Hooks
export const ReviewContext = createContext<ConfirmCreateApptStore | null>(null);
export const useReviewStore = () => {
    const store = useContext(ReviewContext);
    if (!store) {
        throw new Error("useReviewStore must be used within a ReviewContext.Provider");
    }
    return store;
};
//endregion


//region Store
export class ConfirmCreateApptStore {

    parentStore: CreateApptStore;
    createState: DataState<void> = DataState.init();

    constructor({ parentStore }: { parentStore: CreateApptStore }) {
        this.parentStore = parentStore;
        makeObservable(this, {
            createState: observable.ref,
        });
    }

    get t() {
        return this.parentStore.t;
    }

    //region Create Appointment
    buildCreateApptReq(): CreateApptReq {
        const consulationDetailsStore = this.parentStore.consultationDetailsStore;
        const customAmountString = consulationDetailsStore.fee.value;
        const req: CreateApptReq = {
            reason: consulationDetailsStore.reason.value,
            symptoms: consulationDetailsStore.symptoms.value,
            patientId: this.parentStore.slotSelectionStore.selectedPatient!.patientId,
            slotId: this.parentStore.slotSelectionStore.selectedSlot!.slot.slotId,
            consultationMode: this.parentStore.slotSelectionStore.consultationMode.value!.value,
            apptTypeId: this.parentStore.consultationDetailsStore.apptType.value!.value,
            clinicalCategoryId: this.parentStore.consultationDetailsStore.clinicalCategory.value!.value,
            feeAmount: Number(customAmountString),
        };
        return req;
    }

    async createAppointment() {
        try {
            runInAction(() => {
                this.createState = DataState.loading();
            });
            const req = this.buildCreateApptReq();
            const apptDetails = (await createAppointment(req)).getOrThrow();
            runInAction(() => {
                this.createState = DataState.data(undefined);
            });
            toast.success(this.t('review.success.created'));
            this.parentStore.navigate(
                replaceRouteParams(adminAppointmentDetailsRoute, { apptId: apptDetails.apptId }),
                { replace: true }
            );
        }
        catch (error) {
            logger.error("Error creating appointment:", error);
            const appError = AppError.fromAny(error);
            this.createState = DataState.error(appError);
        }
    }
    //endregion

    gotoConsulationDetails(): void {
        this.parentStore.changeStepView(CreateApptStepId.CONSULTATION_DETAILS);
    }

}