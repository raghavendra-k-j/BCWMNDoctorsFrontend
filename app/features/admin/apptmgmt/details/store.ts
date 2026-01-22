import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import type { ApptPaymentInfo } from "@/domain/appt/models/appt-payment-info";
import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import { getApptDetails, getApptPaymentDetails } from "@/domain/appt/services/apptmgmt-service";
import type { SessionStore } from "@/features/session/store";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, reaction, runInAction } from "mobx";
import type { IReactionDisposer } from "mobx";
import type { NavigateFunction } from "react-router";
import { PAYMENT_AUTO_REFRESH_INTERVAL_MS } from "../const";


//region Types and Interfaces
type ApptDetailsStoreProps = {
    navigate: NavigateFunction;
    apptId: string;
    sessionStore: SessionStore;
    t: TFunction;
};
//endregion


//region Store
export class ApptDetailsStore {


    // Input Props
    navigate: NavigateFunction;
    apptId: string | null = null;
    sessionStore: SessionStore;
    t: TFunction;

    // States
    apptDetailsState: DataState<ApptDetails> = DataState.init();
    isCancelDialogOpen: boolean = false;
    resheduleDialogOpen: boolean = false;

    // Payment Details State
    paymentDetailsState: DataState<ApptPaymentInfo> = DataState.init();
    paymentLastUpdated: Date | null = null;
    isRefreshingPaymentDetails: boolean = false;
    autoRefreshIntervalId: number | null = null;
    paymentRefreshDisposer: IReactionDisposer | null = null;

    //region Constructor
    constructor(props: ApptDetailsStoreProps) {
        this.apptId = props.apptId;
        this.navigate = props.navigate;
        this.sessionStore = props.sessionStore;
        this.t = props.t;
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


    //#region Layout Lifecycle
    mount() {
        if(this.apptDetailsState.isInit) {
            this.loadAppointmentDetails();
        }
        if(this.paymentDetailsState.isInit) {
            this.loadPaymentDetails();
        }
        
        // Auto-refresh payment details if status is PENDING
        this.paymentRefreshDisposer = reaction(
            () => this.paymentDetailsState.isLoaded && this.paymentDetails?.status.value === ApptPaymentStatus.PENDING.value,
            (shouldAutoRefresh) => {
                if (shouldAutoRefresh) {
                    this.startAutoRefreshPaymentDetails();
                } else {
                    this.stopAutoRefreshPaymentDetails();
                }
            },
            { fireImmediately: true }
        );
    }

    unmount() {
        this.stopAutoRefreshPaymentDetails();
        if (this.paymentRefreshDisposer) {
            this.paymentRefreshDisposer();
            this.paymentRefreshDisposer = null;
        }
    }

    //#endregion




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

    //#region Getters - UI Visibility
    get showCancel() {
        return this.apptDetails.status.isTenative || this.apptDetails.status.isConfirmed;
    }

    get showReschedule() {
        return this.apptDetails.status.isTenative || this.apptDetails.status.isConfirmed;
    }

    get showJoinMeeting() {
        if (!this.apptDetails.status.isConfirmed) {
            return false;
        }
        const adminUser = this.sessionStore.adminUser;
        if (adminUser.sessionRole.type.isDoctor) {
            //TODO: check if appointment is for this doctor
            return true;
        }
        return false;
    }
    //#endregion

    //#region Actions - Cancel
    openCancelDialog(): void {
        this.setCancelDialogOpen(true);
    }
    //#endregion

    //#region Actions - Reschedule
    openRescheduleDialog(): void {
        this.setRescheduleDialogOpen(true);
    }
    //#endregion

}