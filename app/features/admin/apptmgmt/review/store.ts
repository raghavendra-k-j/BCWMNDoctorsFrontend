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
import type { DoctorFeeListItem } from "@/domain/usermgmt/models/doctor-fee-list-item";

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

    //region Create Appointment
    buildCreateApptReq(): CreateApptReq {
        const consulationDetailsStore = this.parentStore.consultationDetailsStore;
        const feeType = this.selectedFeeType;
        const customAmountString = consulationDetailsStore.customFeeAmount.value;
        const customFeeAmount = feeType.isCustom ? Number(customAmountString) : null;
        const req: CreateApptReq = {
            reason: consulationDetailsStore.reason.value,
            symptoms: consulationDetailsStore.symptoms.value,
            consultationType: consulationDetailsStore.speciality.value!.value,
            patientId: this.parentStore.slotSelectionStore.selectedPatient!.patientId,
            slotId: this.parentStore.slotSelectionStore.selectedSlot!.slot.slotId,
            feeId: feeType.feeId,
            customFeeAmount: customFeeAmount,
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
            toast.success("Appointment created successfully.");
            this.parentStore.navigate(
                replaceRouteParams(adminAppointmentDetailsRoute, { appointmentId: apptDetails.apptId }),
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

    get selectedFeeType(): DoctorFeeListItem {
        return this.parentStore.consultationDetailsStore.feeType.value!;
    }

    gotoConsulationDetails(): void {
        this.parentStore.changeStepView(CreateApptStepId.CONSULTATION_DETAILS);
    }

}