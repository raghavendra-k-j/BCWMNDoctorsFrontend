import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { CreateApptReq } from "@/domain/appt/models/appt-upsert-models";
import { createAppointment } from "@/domain/appt/services/apptmgmt-service";
import { adminAppointmentDetailsRoute } from "@/features/shared/routes/admin-routes";
import { patientAppointmentDetailsRoute } from "@/features/shared/routes/patient-routes";
import { buildRouteUrl } from "@/features/shared/utils/route-utils";
import { errorToast, successToast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { CreateApptStepId, type CreateApptStore } from "../store";
//#region Context and Hooks
export const ConfirmCreateApptContext = createContext<ConfirmCreateApptStore | null>(null);
export const useConfirmCreateApptStore = () => {
    const store = useContext(ConfirmCreateApptContext);
    if (!store) {
        throw new Error("useConfirmCreateApptStore must be used within a ConfirmCreateApptContext.Provider");
    }
    return store;
};
//#endregion


//#region Store
export class ConfirmCreateApptStore {

    //#region Properties
    parentStore: CreateApptStore;
    createState: DataState<void> = DataState.init();
    //#endregion

    //#region Constructor
    constructor({ parentStore }: { parentStore: CreateApptStore }) {
        this.parentStore = parentStore;
        makeObservable(this, {
            createState: observable.ref,
        });
    }
    //#endregion

    //#region Common Getters
    get t(): TFunction {
        return this.parentStore.t;
    }

    get consultationDetailsStore() {
        return this.parentStore.consultationDetailsStore;
    }

    get slotSelectionStore() {
        return this.parentStore.slotSelectionStore;
    }
    //#endregion

    //#region Build Request
    buildCreateApptReq(): CreateApptReq {
        const amountString = this.consultationDetailsStore.fee.value;
        const req: CreateApptReq = {
            reason: this.consultationDetailsStore.reason.value,
            symptoms: this.consultationDetailsStore.symptoms.value,
            patientId: this.slotSelectionStore.selectedPatient!.patientId,
            slotId: this.slotSelectionStore.selectedSlot!.slot.slotId,
            consultationMode: this.consultationDetailsStore.consultationMode.value!.value,
            apptTypeId: this.consultationDetailsStore.apptType.value!.apptTypeId,
            clinicalCategoryId: this.consultationDetailsStore.clinicalCategory.value!.clinicalCategoryId,
            hasMedicalRecordsToUpload: this.consultationDetailsStore.hasMedicalReports.value!,
            totalAmount: Number(amountString),
        };
        return req;
    }
    //#endregion

    //#region Create Appointment
    async createAppointment(): Promise<void> {
        try {
            runInAction(() => {
                this.createState = DataState.loading();
            });
            const req = this.buildCreateApptReq();
            const apptDetails = (await createAppointment(req)).getOrThrow();
            successToast(this.t('messages.apptCreateSuccess'));
            await new Promise((resolve) => setTimeout(resolve, 500));
            // Use patient route if patientUser exists, otherwise use admin route
            const detailsRoute = this.parentStore.patientUser
                ? patientAppointmentDetailsRoute
                : adminAppointmentDetailsRoute;
            this.parentStore.navigate(
                buildRouteUrl(detailsRoute, { pathParams: { apptId: apptDetails.apptId } }),
                { replace: true }
            );
            runInAction(() => {
                this.createState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("Error creating appointment:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.createState = DataState.error(appError);
            });
            errorToast(appError.message, {
                description: appError.description,
            });
        }
    }
    //#endregion

    //#region Navigation
    gotoConsulationDetails(): void {
        this.parentStore.changeStepView(CreateApptStepId.CONSULTATION_DETAILS);
    }
    //#endregion

}
//#endregion