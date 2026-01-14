import { appEnv } from "@/core/config/app-env";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { ApptDetails } from "@/domain/appt/models/appt-details";
import type { ApptPaymentInfo } from "@/domain/appt/models/appt-payment-info";
import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import {
    getApptDetails,
    captureApptPayment,
    syncPaymentStatus
} from "@/domain/appt/services/apptmgmt-service";
import type { PGUIConfig } from "@/domain/common/models/pg-ui-config";
import { getPGUIConfig } from "@/domain/common/services/app-config-service";
import { RAZORPAY_SCRIPT_URL, RAZORPAY_ALERT_PATTERNS } from "@/features/appt/pg/constants";
import { action, computed, makeObservable, observable, runInAction } from "mobx";
import type { TFunction } from "i18next";
import {
    ApptPayPageState,
    type ApptPayPageStateType,
    type ApptPayViewProps,
    type RZPPaymentFailurePayload,
    type RZPPaymentSuccessPayload,
    type PaymentPrefill
} from "./models";
import type { CaptureApptPaymentReq } from "@/domain/appt/models/capture-appt-payment";

/** Razorpay SDK options */
interface RazorpayOptions {
    key: string;
    order_id: string;
    handler: (response: RZPPaymentSuccessPayload) => void;
    prefill?: PaymentPrefill;
    theme?: { color: string };
    modal?: {
        ondismiss?: () => void;
    };
}

/** Extended Window interface with Razorpay */
declare global {
    interface Window {
        Razorpay?: new (options: RazorpayOptions) => {
            open: () => void;
            on: (event: string, handler: (response: unknown) => void) => void;
        };
    }
}

type ApptPayStoreProps = ApptPayViewProps & {
    t: TFunction;
};

/** MobX store managing the payment flow lifecycle */
export class ApptPayStore {
    // Config & Props
    readonly appointmentId: string;
    readonly triggerPaymentOnLoad: boolean;
    readonly t: TFunction;
    readonly onPaymentSuccess: () => void;
    readonly onPaymentFailure: () => void;

    // State
    pageState: ApptPayPageStateType = ApptPayPageState.INIT;
    errorMessage: string | null = null;

    // Data
    private _apptDetails: ApptDetails | null = null;
    private _paymentConfig: PGUIConfig | null = null;
    private _paymentInfo: ApptPaymentInfo | null = null;

    // Payment Results
    successPayload: RZPPaymentSuccessPayload | null = null;
    failurePayload: RZPPaymentFailurePayload | null = null;

    // Internal
    private isProcessing = false;
    private isMounted = false;
    private originalAlert: typeof window.alert | null = null;

    constructor(props: ApptPayStoreProps) {
        this.appointmentId = props.appointmentId;
        this.triggerPaymentOnLoad = props.triggerPaymentOnLoad ?? false;
        this.t = props.t;
        this.onPaymentSuccess = props.onPaymentSuccess;
        this.onPaymentFailure = props.onPaymentFailure;

        logger.debug("[ApptPayStore] Created with triggerPaymentOnLoad:", this.triggerPaymentOnLoad);

        makeObservable<ApptPayStore, "_apptDetails" | "_paymentConfig" | "_paymentInfo">(this, {
            pageState: observable,
            errorMessage: observable,
            _apptDetails: observable.ref,
            _paymentConfig: observable.ref,
            _paymentInfo: observable.ref,
            successPayload: observable.ref,
            failurePayload: observable.ref,

            // Computed
            apptDetails: computed,
            paymentConfig: computed,
            paymentInfo: computed,
            isLoading: computed,
            isReady: computed,
            totalAmount: computed,

            // Actions
            mount: action,
            loadInitData: action,
            syncPayment: action,
            initiatePayment: action,
            retry: action,
        });
    }

    // ─── Computed ─────────────────────────────────────────────────────
    get apptDetails() { return this._apptDetails; }
    get paymentConfig() { return this._paymentConfig; }
    get paymentInfo() { return this._paymentInfo; }
    get isLoading() { return this.pageState === ApptPayPageState.LOADING || this.pageState === ApptPayPageState.SYNCING; }
    get isReady() { return this.pageState === ApptPayPageState.READY; }
    get totalAmount() { return this._paymentInfo?.totalAmount ?? 0; }

    // ─── Lifecycle ────────────────────────────────────────────────────
    mount() {
        this.isMounted = true;
        if (this.pageState === ApptPayPageState.INIT) {
            this.loadInitData();
        }
    }

    unmount() {
        this.isMounted = false;
        this.restoreAlerts();
    }

    // ─── Load Initial Data ────────────────────────────────────────────
    async loadInitData() {
        try {
            runInAction(() => { this.pageState = ApptPayPageState.LOADING; });

            // Load appointment details and payment config in parallel
            const [detailsRes, configRes] = await Promise.all([
                getApptDetails(this.appointmentId),
                getPGUIConfig(appEnv.facilityId),
            ]);

            const details = detailsRes.getOrThrow();
            const config = configRes.getOrThrow();

            runInAction(() => {
                this._apptDetails = details;
                this._paymentConfig = config;
                this._paymentInfo = details.paymentInfo;
            });

            // Load Razorpay SDK
            await this.loadSdk();

            // Check if still mounted after async operations
            if (!this.isMounted) return;

            // Determine next state based on appointment
            this.evaluateStateAfterLoad(details);
        }
        catch (error) {
            logger.error("Error loading payment init data:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.pageState = ApptPayPageState.ERROR;
                this.errorMessage = appError.message ?? this.t("pay.loadFailed");
            });
        }
    }

    private evaluateStateAfterLoad(details: ApptDetails) {
        // Free appointment - no payment needed
        if (details.isFreeAppointment) {
            runInAction(() => { this.pageState = ApptPayPageState.FREE_APPT; });
            return;
        }

        // Already paid
        if (details.paymentInfo?.status.value === ApptPaymentStatus.SUCCESS.value) {
            runInAction(() => { this.pageState = ApptPayPageState.ALREADY_PAID; });
            return;
        }

        // Need to sync and then proceed
        this.syncPayment();
    }

    // ─── Load SDK ─────────────────────────────────────────────────────
    private loadSdk(): Promise<void> {
        return new Promise((resolve, reject) => {
            const existingScript = document.querySelector(`script[src="${RAZORPAY_SCRIPT_URL}"]`);

            if (existingScript) {
                resolve();
                return;
            }

            const script = document.createElement("script");
            script.src = RAZORPAY_SCRIPT_URL;
            script.async = true;

            script.onload = () => resolve();
            script.onerror = () => reject(new Error("Failed to load payment SDK"));

            document.body.appendChild(script);
        });
    }

    // ─── Sync Payment Status ──────────────────────────────────────────
    async syncPayment() {
        try {
            runInAction(() => { this.pageState = ApptPayPageState.SYNCING; });

            // Sync triggers server-side payment status check
            const result = await syncPaymentStatus(this.appointmentId);
            const syncRes = result.getOrThrow();

            // If sync succeeded, re-fetch appointment details for updated payment info
            if (syncRes.success) {
                const detailsRes = await getApptDetails(this.appointmentId);
                const details = detailsRes.getOrThrow();
                
                runInAction(() => {
                    this._apptDetails = details;
                    this._paymentInfo = details.paymentInfo;
                });

                // Check if payment was completed externally
                if (details.paymentInfo?.status.value === ApptPaymentStatus.SUCCESS.value) {
                    runInAction(() => { this.pageState = ApptPayPageState.ALREADY_PAID; });
                    return;
                }
            }

            runInAction(() => { this.pageState = ApptPayPageState.READY; });

            // Check if still mounted before triggering payment
            if (!this.isMounted) return;

            // Trigger payment on load if configured
            logger.debug("[ApptPayStore] syncPayment complete, triggerPaymentOnLoad:", this.triggerPaymentOnLoad);
            if (this.triggerPaymentOnLoad) {
                logger.debug("[ApptPayStore] Auto-triggering payment...");
                this.initiatePayment();
            }
        }
        catch (error) {
            logger.error("Error syncing payment status:", error);
            // Proceed to ready state even if sync fails
            runInAction(() => { this.pageState = ApptPayPageState.READY; });

            // Check if still mounted before triggering payment
            if (!this.isMounted) return;
            
            // Still trigger payment on load if configured
            if (this.triggerPaymentOnLoad) {
                this.initiatePayment();
            }
        }
    }

    // ─── Initiate Payment ─────────────────────────────────────────────
    initiatePayment() {
        // Guard against multiple invocations and unmounted state
        if (this.isProcessing || this.pageState === ApptPayPageState.PROCESSING) {
            logger.debug("[ApptPayStore] initiatePayment blocked: already processing");
            return;
        }
        if (!this.isMounted) {
            logger.debug("[ApptPayStore] initiatePayment blocked: not mounted");
            return;
        }
        if (!window.Razorpay || !this._paymentInfo?.pgRefId || !this._paymentConfig) {
            logger.warn("Cannot initiate payment: missing requirements");
            return;
        }

        runInAction(() => { this.pageState = ApptPayPageState.PROCESSING; });
        this.isProcessing = true;
        this.interceptAlerts();

        const options: RazorpayOptions = {
            key: this._paymentConfig.pgKey,
            order_id: this._paymentInfo.pgRefId,
            handler: (response) => this.handlePaymentSuccess(response),
            prefill: this.buildPrefill(),
            theme: { color: this._paymentConfig.themeColor },
            modal: {
                ondismiss: () => this.handleModalDismiss(),
            },
        };

        try {
            const rzp = new window.Razorpay(options);
            rzp.on("payment.failed", (response: unknown) => this.handlePaymentFailure(response));
            rzp.open();
        }
        catch (error) {
            this.handleCheckoutError(error instanceof Error ? error.message : "Payment initialization failed");
        }
    }

    private buildPrefill(): PaymentPrefill {
        if (!this._apptDetails) return {};
        return {
            name: this._apptDetails.patientInfo.name,
            email: this._apptDetails.patientInfo.email ?? undefined,
            contact: this._apptDetails.patientInfo.phone ?? undefined,
        };
    }

    //#region Payment Success
    private async handlePaymentSuccess(response: RZPPaymentSuccessPayload) {
        try {
            const captureReq: CaptureApptPaymentReq = {
                apptId: this.appointmentId,
                pgPaymentId: response.razorpay_payment_id,
                pgOrderId: response.razorpay_order_id,
                pgSignature: response.razorpay_signature,
            };
            const apptDetails = (await captureApptPayment(this.appointmentId, captureReq)).getOrThrow();
            runInAction(() => {
                this._apptDetails = apptDetails;
                this.pageState = ApptPayPageState.SUCCESS;
            });
            this.onPaymentSuccess();
        }
        catch(error) {
            logger.error("Error handling payment success:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.pageState = ApptPayPageState.FAILURE;
            });
            this.onPaymentFailure();
        }
        finally {
            this.isProcessing = false;
        }
    }

    private handlePaymentFailure(response: unknown) {
        this.isProcessing = false;
        this.restoreAlerts();

        const errorResponse = response as { error: RZPPaymentFailurePayload };
        runInAction(() => {
            this.failurePayload = errorResponse.error;
            this.pageState = ApptPayPageState.FAILURE;
        });

        this.onPaymentFailure?.();
    }

    private handleModalDismiss() {
        this.restoreAlerts();
        if (this.isProcessing) {
            this.isProcessing = false;
            runInAction(() => { this.pageState = "ready"; });
        }
    }

    private handleCheckoutError(message: string) {
        this.isProcessing = false;
        this.restoreAlerts();
        runInAction(() => {
            this.failurePayload = {
                code: "CHECKOUT_ERROR",
                description: message,
                source: "checkout",
                step: "initialization",
                reason: "checkout_failed",
            };
            this.pageState = ApptPayPageState.FAILURE;
        });
    }

    // ─── Retry ────────────────────────────────────────────────────────
    retry() {
        runInAction(() => {
            this.failurePayload = null;
            this.pageState = ApptPayPageState.READY;
        });
    }

    // ─── Alert Interception ───────────────────────────────────────────
    private interceptAlerts() {
        this.originalAlert = window.alert;
        window.alert = (message: string) => {
            const lowerMessage = message?.toLowerCase() || "";
            const isRazorpayError = RAZORPAY_ALERT_PATTERNS.some(pattern =>
                lowerMessage.includes(pattern)
            );

            if (isRazorpayError || this.isProcessing) {
                this.handleCheckoutError(message);
            } else {
                this.originalAlert?.(message);
            }
        };
    }

    private restoreAlerts() {
        if (this.originalAlert) {
            window.alert = this.originalAlert;
            this.originalAlert = null;
        }
    }
}
