import { AppError } from "@/core/error/app-error";
import type { AppointmentDetails } from "@/domain/appointment/models/appointment-details";
import type { AppointmentPaymentDetails } from "@/domain/appointment/models/appointment-payment-details";
import { getAppointmentDetailById, getAppointmentPaymentDetails } from "@/domain/appointment/services/appointment-service";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { PAYMENT_AUTO_REFRESH_INTERVAL_MS } from "./const";

type AppointmentDetailsStoreProps = {
    id: number;
};

export class AppointmentDetailsStore {


    id: number;
    detailsState: DataState<AppointmentDetails> = DataState.init();
    isCancelDialogOpen: boolean = false;
    resheduleDialogOpen: boolean = false;


    paymentDetailsState: DataState<AppointmentPaymentDetails> = DataState.init();
    paymentLastUpdated: Date | null = null;
    isRefreshingPaymentDetails: boolean = false;
    autoRefreshIntervalId: number | null = null;

    constructor(props: AppointmentDetailsStoreProps) {
        this.id = props.id;
        makeObservable(this, {
            detailsState: observable.ref,
            isCancelDialogOpen: observable,
            resheduleDialogOpen: observable,
            paymentDetailsState: observable.ref,
            paymentLastUpdated: observable.ref,
            isRefreshingPaymentDetails: observable,
            autoRefreshIntervalId: observable.ref,
        });
    }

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


    get details() {
        return this.detailsState.value!;
    }

    get paymentDetails() {
        return this.paymentDetailsState.value!;
    }

    updateAppointmentDetails(details: AppointmentDetails) {
        runInAction(() => {
            this.detailsState = DataState.data(details);
        });
    }

    async loadAppointmentDetails() {
        try {
            runInAction(() => {
                this.detailsState = DataState.loading();
            });
            const details = (await getAppointmentDetailById(this.id!)).getOrThrow();
            runInAction(() => {
                this.detailsState = DataState.data(details);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.detailsState = DataState.error(appError);
            });
        }
    }

    onAppointmentCancelled() {
        this.setCancelDialogOpen(false);
        this.loadAppointmentDetails();
    }

    onAppointmentRescheduled() {
        this.setRescheduleDialogOpen(false);
        this.loadAppointmentDetails();
    }


    async loadPaymentDetails() {
        try {
            runInAction(() => {
                this.paymentDetailsState = DataState.loading();
            });
            const paymentDetails = (await getAppointmentPaymentDetails(this.id)).getOrThrow();
            runInAction(() => {
                this.paymentLastUpdated = new Date();
                this.paymentDetailsState = DataState.data(paymentDetails);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.paymentDetailsState = DataState.error(appError);
            });
        }
    }

    async refreshPaymentDetails() {
        try {
            runInAction(() => {
                this.isRefreshingPaymentDetails = true;
            });
            const paymentDetails = (await getAppointmentPaymentDetails(this.id)).getOrThrow();
            runInAction(() => {
                this.paymentLastUpdated = new Date();
                this.paymentDetailsState = DataState.data(paymentDetails);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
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



}