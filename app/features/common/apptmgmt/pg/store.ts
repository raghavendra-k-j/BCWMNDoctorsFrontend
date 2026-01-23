
import { facilityConfig } from "@/core/config/facility-config";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import { CaptureApptPaymentReqSchema } from "@/domain/appt/models/capture-appt-payment";
import { captureApptPayment, getApptDetails, reconcileApptPayment } from "@/domain/appt/services/apptmgmt-service";
import type { PgUiData } from "@/domain/common/models/pg-ui-config";
import { getPgUiData } from "@/domain/common/services/app-config-service";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { OnApptPaymentFailure, OnApptPaymentSuccess, RazorpayError, RazorpayResponse } from "./models";

export const ApptPgStoreContext = createContext<ApptPgStore | null>(null);
export const useApptPgStore = () => {
    const store = useContext(ApptPgStoreContext);
    if (!store) {
        throw new Error("useApptPgStore must be used within an ApptPgStoreProvider");
    }
    return store;
}

export enum ApptPgPageState {
    INIT = "init",
    PAYMENT_PENDING = "payment_pending",
    PAYMENT_CAPTURING = "payment_capturing",
    PAYMENT_RECONCILING = "payment_reconciling",
    PAYMENT_SUCCESS = "payment_success",
    PAYMENT_FAILURE = "payment_failure",
    PAYMENT_CANCELLED = "payment_cancelled",
    APPT_FREE = "appt_free",
    UNKNOW_STATE = "unknown_state",
}

export class ApptPgStore {

    appointmentId: string;
    onPaymentSuccess: OnApptPaymentSuccess;
    onPaymentFailure: OnApptPaymentFailure;
    openPaymentOnLoad: boolean;

    isMounted: boolean = false;

    initDataState: DataState<void> = DataState.init();
    captureState: DataState<void> = DataState.init();
    _apptDetails: ApptDetails | null = null;
    _pgUiData: PgUiData | null = null;
    _pageState: ApptPgPageState = ApptPgPageState.INIT;
    _hasAutoReloaded: boolean = false;
    _lastRazorpayResponse: RazorpayResponse | null = null;
    _hasOpenedPayment: boolean = false;
    _isInitialPaymentSuccess: boolean = false;

    static readonly SUCCESS_REDIRECT_DELAY_MS = 3000;

    constructor({
        appointmentId,
        onPaymentSuccess,
        onPaymentFailure,
        openPaymentOnLoad = true
    }: {
        appointmentId: string;
        onPaymentSuccess: OnApptPaymentSuccess;
        onPaymentFailure: OnApptPaymentFailure;
        openPaymentOnLoad?: boolean;
    }) {
        this.appointmentId = appointmentId;
        this.onPaymentSuccess = onPaymentSuccess;
        this.onPaymentFailure = onPaymentFailure;
        this.openPaymentOnLoad = openPaymentOnLoad;
        makeObservable(this, {
            initDataState: observable.ref,
            captureState: observable.ref,
            _pageState: observable.ref,
            _isInitialPaymentSuccess: observable.ref,
            computePageState: action,
            setPageState: action,
        });
    }

    mount() {
        this.isMounted = true;
        if (this.initDataState.isInit) {
            this.loadApptDetails();
        }
    }

    unmount() {
        this.isMounted = false;
    }

    //#region Common Getters
    get apptDetails() {
        return this._apptDetails!;
    }

    get pgUiData() {
        return this._pgUiData!;
    }

    get pageState() {
        return this._pageState;
    }

    /** 
     * Returns true only on first load when openPaymentOnLoad is enabled.
     * Subsequent refreshes or navigations won't auto-open the modal.
     */
    get shouldOpenPaymentOnLoad() {
        return this.openPaymentOnLoad && !this._hasOpenedPayment;
    }
    
    /** Returns true if this was the initial payment success (for auto-redirect) */
    get isInitialPaymentSuccess() {
        return this._isInitialPaymentSuccess;
    }
    //#endregion


    //#region Page State Management
    setPageState(state: ApptPgPageState) {
        this._pageState = state;
    }
    //#endregion


    //#region Load Appt Details
    async loadApptDetails() {
        try {
            runInAction(() => this.initDataState = DataState.loading());
            const [pgUiDataRes, apptDetailsRes] = await Promise.all([
                getPgUiData(facilityConfig.facilityId),
                getApptDetails(this.appointmentId)
            ]);
            const apptDetails = apptDetailsRes.getOrThrow();
            const pgUiData = pgUiDataRes.getOrThrow();
            runInAction(() => {
                this._apptDetails = apptDetails;
                this._pgUiData = pgUiData;
                this.initDataState = DataState.data(undefined);
            });
            this.computePageState();
        }
        catch (e) {
            logger.debug("Failed to initial data", e);
            const appError = toAppError(e);
            runInAction(() => this.initDataState = DataState.error(appError));
        }
    }
    //#endregion


    //#region Refresh Appt Details (Manual)
    async refreshApptDetails() {
        try {
            runInAction(() => this.initDataState = DataState.loading());
            const apptDetailsRes = await getApptDetails(this.appointmentId);
            const apptDetails = apptDetailsRes.getOrThrow();
            runInAction(() => {
                this._apptDetails = apptDetails;
                this.initDataState = DataState.data(undefined);
            });
            this.computePageState();
        }
        catch (e) {
            logger.debug("Failed to refresh appt details", e);
            const appError = toAppError(e);
            runInAction(() => this.initDataState = DataState.error(appError));
        }
    }
    //#endregion


    //#region Silent Refresh (for countdown expiry)
    async silentRefreshApptDetails() {
        try {
            logger.debug("Silently refreshing appt details after countdown expiry");
            const apptDetailsRes = await getApptDetails(this.appointmentId);
            const apptDetails = apptDetailsRes.getOrThrow();
            runInAction(() => {
                this._apptDetails = apptDetails;
            });
            this.computePageState();
        }
        catch (e) {
            logger.debug("Failed to silently refresh appt details", e);
        }
    }
    //#endregion


    //#region Open Payment Gateway
    openPaymentGateway() {
        this._hasOpenedPayment = true;
        
        const options = {
            "key": this.pgUiData.pgKey,
            "theme": {
                "backdrop_color": "var(--dialog-backdrop)"
            },
            "modal": {
                "confirm_close": true,
                "animation": false,
                "handleback": true,
                "ondismiss": this.handleModalDismiss.bind(this)
            },
            "order_id": this.apptDetails.paymentInfo!.pgOrderId,
            "handler": this.handleSuccess.bind(this),
            "prefill": {
                "email": this.apptDetails.patientInfo.email,
                "contact": this.apptDetails.patientInfo.phone,
            },
            "retry": {
                "enabled": false
            }
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.on("payment.failed", this.handleFailure.bind(this));
        rzp.open();
    }
    //#endregion


    //#region Compute the State
    computePageState() {
        const apptDetails = this.apptDetails;

        if (apptDetails.isFreeAppointment) {
            runInAction(() => this._pageState = ApptPgPageState.APPT_FREE);
            return;
        }

        const apptPaymentInfo = apptDetails.paymentInfo!;
        const paymentStatus = apptPaymentInfo.status;

        if (paymentStatus.isPending) {
            runInAction(() => this._pageState = ApptPgPageState.PAYMENT_PENDING);
            return;
        }
        if (paymentStatus.isSuccess) {
            runInAction(() => this._pageState = ApptPgPageState.PAYMENT_SUCCESS);
            return;
        }
        if (paymentStatus.isCancelled) {
            runInAction(() => this._pageState = ApptPgPageState.PAYMENT_CANCELLED);
            return;
        }

        runInAction(() => this._pageState = ApptPgPageState.UNKNOW_STATE);
    }
    //#endregion


    //#region Handle Payment Success (from Razorpay)
    async handleSuccess(response: RazorpayResponse) {
        logger.debug("Payment Success", response);
        this._lastRazorpayResponse = response;

        runInAction(() => {
            this.captureState = DataState.loading();
            this._pageState = ApptPgPageState.PAYMENT_CAPTURING;
        });

        try {
            await (await captureApptPayment(this.appointmentId, CaptureApptPaymentReqSchema.parse({
                apptId: this.appointmentId,
                pgPaymentId: response.razorpay_payment_id,
                pgOrderId: response.razorpay_order_id,
                pgSignature: response.razorpay_signature,
            }))).getOrThrow();

            runInAction(() => {
                this.captureState = DataState.data(undefined);
                this._pageState = ApptPgPageState.PAYMENT_SUCCESS;
                this._isInitialPaymentSuccess = true;
            });
            this.onPaymentSuccess();
        }
        catch (e) {
            logger.debug("Failed to capture payment", e);
            await this.handleCaptureError(e);
        }
    }
    //#endregion


    //#region Handle Capture Error with Reconciliation
    async handleCaptureError(e: unknown) {
        if (!this._hasAutoReloaded) {
            this._hasAutoReloaded = true;
            logger.debug("Attempting reconciliation after capture failure");

            // First, try to reconcile payment status from the payment gateway
            try {
                runInAction(() => {
                    this._pageState = ApptPgPageState.PAYMENT_RECONCILING;
                });

                const reconcileRes = await reconcileApptPayment(this.appointmentId);
                const syncResult = reconcileRes.getOrThrow();
                
                logger.debug("Reconciliation result:", syncResult);

                // Reload appointment details to get updated state
                const apptDetailsRes = await getApptDetails(this.appointmentId);
                const apptDetails = apptDetailsRes.getOrThrow();

                runInAction(() => {
                    this._apptDetails = apptDetails;
                });

                if (apptDetails.paymentInfo?.status?.isSuccess) {
                    runInAction(() => {
                        this.captureState = DataState.data(undefined);
                        this._pageState = ApptPgPageState.PAYMENT_SUCCESS;
                        this._isInitialPaymentSuccess = true;
                    });
                    this.onPaymentSuccess();
                    return;
                }

                if (apptDetails.paymentInfo?.status?.isPending) {
                    runInAction(() => {
                        this.captureState = DataState.init();
                        this._pageState = ApptPgPageState.PAYMENT_PENDING;
                    });
                    return;
                }
            }
            catch (reconcileError) {
                logger.debug("Reconciliation failed, trying to reload appt details", reconcileError);
                
                // Fallback: try to reload appt details directly
                try {
                    const apptDetailsRes = await getApptDetails(this.appointmentId);
                    const apptDetails = apptDetailsRes.getOrThrow();

                    runInAction(() => {
                        this._apptDetails = apptDetails;
                    });

                    if (apptDetails.paymentInfo?.status?.isSuccess) {
                        runInAction(() => {
                            this.captureState = DataState.data(undefined);
                            this._pageState = ApptPgPageState.PAYMENT_SUCCESS;
                            this._isInitialPaymentSuccess = true;
                        });
                        this.onPaymentSuccess();
                        return;
                    }
                }
                catch (reloadError) {
                    logger.debug("Failed to reload appt details", reloadError);
                }
            }
        }

        const appError = toAppError(e);
        runInAction(() => {
            this.captureState = DataState.error(appError);
            this._pageState = ApptPgPageState.PAYMENT_FAILURE;
        });
        this.onPaymentFailure();
    }
    //#endregion


    //#region Retry Payment Capture
    async retryPaymentCapture() {
        if (this._lastRazorpayResponse) {
            await this.handleSuccess(this._lastRazorpayResponse);
        } else {
            this.openPaymentGateway();
        }
    }
    //#endregion


    //#region Handle Payment Failure (from Razorpay)
    async handleFailure(response: RazorpayError) {
        logger.debug("Payment Failed", response);
        runInAction(() => {
            this._pageState = ApptPgPageState.PAYMENT_FAILURE;
        });
        this.onPaymentFailure();
    }
    //#endregion


    //#region Handle Modal Dismiss
    async handleModalDismiss() {
        logger.debug("Modal Dismissed");
    }
    //#endregion


    //#region Manual Reconcile Payment
    /**
     * Manually trigger payment reconciliation.
     * Called from the failure view to sync payment status from the payment gateway.
     */
    async reconcilePayment() {
        try {
            runInAction(() => {
                this._pageState = ApptPgPageState.PAYMENT_RECONCILING;
                this.captureState = DataState.loading();
            });

            // Call reconciliation endpoint
            const reconcileRes = await reconcileApptPayment(this.appointmentId);
            reconcileRes.getOrThrow();

            // Reload appointment details to get updated state
            const apptDetailsRes = await getApptDetails(this.appointmentId);
            const apptDetails = apptDetailsRes.getOrThrow();

            runInAction(() => {
                this._apptDetails = apptDetails;
            });

            // Check payment status and update page state accordingly
            if (apptDetails.paymentInfo?.status?.isSuccess) {
                runInAction(() => {
                    this.captureState = DataState.data(undefined);
                    this._pageState = ApptPgPageState.PAYMENT_SUCCESS;
                    this._isInitialPaymentSuccess = true;
                });
                this.onPaymentSuccess();
                return;
            }

            if (apptDetails.paymentInfo?.status?.isPending) {
                runInAction(() => {
                    this.captureState = DataState.init();
                    this._pageState = ApptPgPageState.PAYMENT_PENDING;
                });
                return;
            }

            // If still failed or unknown status, show failure view
            runInAction(() => {
                this.captureState = DataState.init();
                this._pageState = ApptPgPageState.PAYMENT_FAILURE;
            });
        }
        catch (error) {
            logger.debug("Manual reconciliation failed", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.captureState = DataState.error(appError);
                this._pageState = ApptPgPageState.PAYMENT_FAILURE;
            });
        }
    }
    //#endregion

}
