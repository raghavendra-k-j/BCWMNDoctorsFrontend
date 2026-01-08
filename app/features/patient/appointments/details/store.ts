import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import type { ApptPaymentInfo } from "@/domain/appt/models/appt-payment-info";
import { getApptDetails } from "@/domain/appt/services/apptmgmt-service";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";

//#region Context and Hook
export const AppointmentDetailsContext = createContext<AppointmentDetailsStore | null>(null);
export const useAppointmentDetailsStore = () => {
    const context = useContext(AppointmentDetailsContext);
    if (!context) {
        throw new Error("useAppointmentDetailsStore must be used within AppointmentDetailsContext.Provider");
    }
    return context;
}
//#endregion

//#region Store
export class AppointmentDetailsStore {

    appointmentId: string;
    t: TFunction;

    // Appointment Details
    private _apptDetails: ApptDetails | null = null;
    private _paymentDetails: ApptPaymentInfo | null = null;

    // Data States
    initDataState: DataState<void> = DataState.init();

    // Last updated timestamps
    apptDetailsLastUpdated: Date | null = null;
    paymentLastUpdated: Date | null = null;

    constructor({ appointmentId, t }: { appointmentId: string, t: TFunction }) {
        this.appointmentId = appointmentId;
        this.t = t;
        makeObservable<AppointmentDetailsStore, "_apptDetails" | "_paymentDetails">(this, {
            _apptDetails: observable.ref,
            _paymentDetails: observable.ref,

            initDataState: observable.ref,

            apptDetailsLastUpdated: observable.ref,
            paymentLastUpdated: observable.ref,
        });
    }

    //#region Lifecycle
    mount() {
        if (this.initDataState.isInit) {
            this.loadInitData();
        }
    }

    unmount() {
        // Cleanup if needed
    }
    //#endregion

    //#region Data Getters
    get apptDetails(): ApptDetails {
        return this._apptDetails!;
    }

    get paymentDetails(): ApptPaymentInfo | null {
        return this._paymentDetails;
    }
    //#endregion

    //#region Load Initial Data
    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            // Load appointment details
            const apptDetails = (await getApptDetails(this.appointmentId)).getOrThrow();

            runInAction(() => {
                this._apptDetails = apptDetails;
                this.apptDetailsLastUpdated = new Date();

                // Extract payment details from appointment details (if present)
                if (apptDetails.paymentInfo) {
                    this._paymentDetails = apptDetails.paymentInfo;
                    this.paymentLastUpdated = new Date();
                }

                this.initDataState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("Error loading appointment details:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initDataState = DataState.error(appError);
            });
        }
    }
    //#endregion
}
//#endregion