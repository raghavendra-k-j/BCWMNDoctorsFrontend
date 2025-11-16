import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import type { ApptPaymentInfo } from "@/domain/appt/models/appt-payment-info";
import { getApptDetails, getApptPaymentDetails } from "@/domain/appt/services/apptmgmt-service";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { PAYMENT_AUTO_REFRESH_INTERVAL_MS } from "../const";

//region Context and Hooks
export const ApptDetailsContext = createContext<ApptDetailsStore | null>(null);
export function useApptDetailsStore(): ApptDetailsStore {
    const store = useContext(ApptDetailsContext);
    if (!store) {
        throw new Error("useApptDetailsStore must be used within a ApptDetailsContext.Provider");
    }
    return store;
}
//endregion



//region Types and Interfaces
type ApptDetailsStoreProps = {
    apptId: string;
};
//endregion


//region Store
export class ApptDetailsStore {

    // Input Props
    apptId: string | null = null;

    // States
    apptDetailsState: DataState<ApptDetails> = DataState.init();
    isCancelDialogOpen: boolean = false;
    resheduleDialogOpen: boolean = false;

    // Payment Details State
    paymentDetailsState: DataState<ApptPaymentInfo> = DataState.init();
    paymentLastUpdated: Date | null = null;
    isRefreshingPaymentDetails: boolean = false;
    autoRefreshIntervalId: number | null = null;

    //region Constructor
    constructor(props: ApptDetailsStoreProps) {
        this.apptId = props.apptId;
        makeObservable(this, {
            // States
            apptDetailsState: observable.ref,
            isCancelDialogOpen: observable,
            resheduleDialogOpen: observable,

            // Payment State
            paymentDetailsState: observable.ref,
            paymentLastUpdated: observable.ref,
            isRefreshingPaymentDetails: observable,
        });
    }
    //endregion

    //region Cancel and Reschedule Dialogs
    setCancelDialogOpen(isOpen: boolean) {
        runInAction(() => {
            this.isCancelDialogOpen = isOpen;
        });
    }

    setRescheduleDialogOpen(isOpen: boolean) {
        runInAction(() => {
            this.resheduleDialogOpen = isOpen;
        });
    }

    onAppointmentCancelled() {
        this.setCancelDialogOpen(false);
        this.loadAppointmentDetails();
    }

    onAppointmentRescheduled() {
        this.setRescheduleDialogOpen(false);
        this.loadAppointmentDetails();
    }
    //endregion


    //region Easy Getters
    get apptDetails() {
        return this.apptDetailsState.value!;
    }

    get paymentDetails() {
        return this.paymentDetailsState.value!;
    }

    updateAppointmentDetails(details: ApptDetails) {
        runInAction(() => {
            this.apptDetailsState = DataState.data(details);
        });
    }
    //endregion


    //region Load Appointmetn Details
    async loadAppointmentDetails() {
        try {
            runInAction(() => {
                this.apptDetailsState = DataState.loading();
            });
            const details = (await getApptDetails(this.apptId!)).getOrThrow();
            runInAction(() => {
                this.apptDetailsState = DataState.data(details);
            });
        }
        catch (error) {
            console.error("Error loading appointment details:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.apptDetailsState = DataState.error(appError);
            });
        }
    }
    //endregion


    //region Load Payment Details
    async loadPaymentDetails() {
        try {
            runInAction(() => {
                this.paymentDetailsState = DataState.loading();
            });
            const paymentDetails = (await getApptPaymentDetails(this.apptId!)).getOrThrow();
            runInAction(() => {
                this.paymentLastUpdated = new Date();
                this.paymentDetailsState = DataState.data(paymentDetails);
            });
        }
        catch (error) {
            logger.error("Error loading payment details:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.paymentDetailsState = DataState.error(appError);
            });
        }
    }
    //endregion

    //region Payment Details Auto Refresh
    async refreshPaymentDetails() {
        try {
            runInAction(() => {
                this.isRefreshingPaymentDetails = true;
            });
            const paymentDetails = (await getApptPaymentDetails(this.apptId!)).getOrThrow();
            runInAction(() => {
                this.paymentLastUpdated = new Date();
                this.paymentDetailsState = DataState.data(paymentDetails);
            });
        }
        catch (error) {
            logger.error("Error refreshing payment details:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.paymentDetailsState = DataState.error(appError);
            });
        }
        finally {
            runInAction(() => {
                this.isRefreshingPaymentDetails = false;
            });
        }
    }

    startAutoRefreshPaymentDetails() {
        this.stopAutoRefreshPaymentDetails();
        this.autoRefreshIntervalId = window.setInterval(() => {
            runInAction(() => {
                if (!this.isRefreshingPaymentDetails) {
                    this.refreshPaymentDetails();
                }
            });
        }, PAYMENT_AUTO_REFRESH_INTERVAL_MS);
    }

    stopAutoRefreshPaymentDetails() {
        if (this.autoRefreshIntervalId !== null) {
            clearInterval(this.autoRefreshIntervalId);
            runInAction(() => {
                this.autoRefreshIntervalId = null;
            });
        }
    }
    //endregion



}