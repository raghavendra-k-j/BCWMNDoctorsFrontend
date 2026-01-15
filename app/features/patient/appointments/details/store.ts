import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import type { ApptPaymentInfo } from "@/domain/appt/models/appt-payment-info";
import { getApptDetails } from "@/domain/appt/services/apptmgmt-service";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { action, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";

export const AppointmentDetailsContext = createContext<AppointmentDetailsStore | null>(null);

export const useAppointmentDetailsStore = () => {
    const context = useContext(AppointmentDetailsContext);
    if (!context) {
        throw new Error("useAppointmentDetailsStore must be used within AppointmentDetailsContext.Provider");
    }
    return context;
}

/** Store managing appointment details page state and data loading. */
export class AppointmentDetailsStore {

    appointmentId: string;
    t: TFunction;

    private _apptDetails: ApptDetails | null = null;
    private _paymentInfo: ApptPaymentInfo | null = null;

    initDataState: DataState<void> = DataState.init();

    apptDetailsLastUpdated: Date | null = null;
    paymentLastUpdated: Date | null = null;
    isCancelDialogOpen = false;
    isRescheduleDialogOpen = false;
    isPaymentDialogOpen = false;

    constructor({ appointmentId, t }: { appointmentId: string, t: TFunction }) {
        this.appointmentId = appointmentId;
        this.t = t;
        makeObservable<AppointmentDetailsStore, "_apptDetails" | "_paymentInfo">(this, {
            _apptDetails: observable.ref,
            _paymentInfo: observable.ref,
            initDataState: observable.ref,
            apptDetailsLastUpdated: observable.ref,
            paymentLastUpdated: observable.ref,
            isCancelDialogOpen: observable,
            setCancelDialogOpen: action,
            isRescheduleDialogOpen: observable,
            setRescheduleDialogOpen: action,
            isPaymentDialogOpen: observable,
            setPaymentDialogOpen: action,
        });
    }

    mount() {
        if (this.initDataState.isInit) {
            this.loadInitData();
        }
    }

    unmount() {}

    setCancelDialogOpen(open: boolean) {
        this.isCancelDialogOpen = open;
    }

    setRescheduleDialogOpen(open: boolean) {
        this.isRescheduleDialogOpen = open;
    }

    setPaymentDialogOpen(open: boolean) {
        this.isPaymentDialogOpen = open;
    }

    onApptCancelled() {
        this.setCancelDialogOpen(false);
        this.loadInitData();
    }

    onApptRescheduled() {
        this.setRescheduleDialogOpen(false);
        this.loadInitData();
    }

    onPaymentSuccess() {
        this.setPaymentDialogOpen(false);
        // Refresh the page to get the latest appointment state
        window.location.reload();
    }

    onPaymentFailure() {
        // Keep dialog open so user can retry
    }

    get apptDetails(): ApptDetails {
        return this._apptDetails!;
    }

    get paymentInfo(): ApptPaymentInfo | null {
        return this._paymentInfo;
    }

    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });

            const apptDetails = (await getApptDetails(this.appointmentId)).getOrThrow();

            runInAction(() => {
                this._apptDetails = apptDetails;
                this.apptDetailsLastUpdated = new Date();

                if (apptDetails.paymentInfo) {
                    this._paymentInfo = apptDetails.paymentInfo;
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
}
