import { toAppError } from "@/core/error/app-error-factory";
import { formatFullName } from "@/core/utils/name";
import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import { capturePayment, getApptDetails } from "@/domain/appt/services/apptmgmt-service";
import type { RazorpayErrorResponse, RazorpayOptions } from "@/features/pg/pg.d";
import { makeObservable, observable, computed, runInAction, action } from "mobx";
import { RAZORPAY_KEY, RAZORPAY_SCRIPT_URL, DEFAULT_THEME_COLOR, RAZORPAY_ALERT_PATTERNS } from "./constants";
import type {
    ApptPaymentPageState,
    ApptPaymentData,
    PaymentSuccessResponse,
    PaymentFailureResponse,
    PaymentPrefill
} from "./models";

//#region Store Props
type ApptPaymentStoreProps = {
    apptId: string;
};
//#endregion

/**
 * ApptPaymentStore manages the complete appointment payment flow:
 * 
 * 1. Load appointment details by apptId
 * 2. Validate payment is possible (not already paid, not cancelled, etc.)
 * 3. Get pgRefId (Razorpay order ID) from ApptPaymentInfo
 * 4. Initialize Razorpay SDK
 * 5. Handle payment success/failure
 */
export class ApptPaymentStore {

    //#region Properties
    readonly apptId: string;

    // Page State
    pageState: ApptPaymentPageState = "loading";
    apptData: ApptPaymentData | null = null;
    errorMessage: string | null = null;

    // Payment State
    successData: PaymentSuccessResponse | null = null;
    failureData: PaymentFailureResponse | null = null;

    // Internal
    private isProcessingRef = false;
    private scriptElement: HTMLScriptElement | null = null;
    private originalAlert: typeof window.alert | null = null;
    //#endregion

    //#region Constructor
    constructor(props: ApptPaymentStoreProps) {
        this.apptId = props.apptId;

        makeObservable(this, {
            pageState: observable,
            apptData: observable.ref,
            errorMessage: observable,
            successData: observable.ref,
            failureData: observable.ref,

            // Computed
            isLoading: computed,
            isReady: computed,
            isProcessing: computed,
            isSuccess: computed,
            isFailure: computed,
            orderId: computed,
            prefill: computed,

            // Actions
            loadAppointment: action,
            loadSdk: action,
            initiatePayment: action,
            retry: action,
            setFailure: action,
        });
    }
    //#endregion

    //#region Computed Properties
    get isLoading(): boolean {
        return this.pageState === "loading" || this.pageState === "sdk_loading";
    }

    get isReady(): boolean {
        return this.pageState === "ready";
    }

    get isProcessing(): boolean {
        return this.pageState === "processing";
    }

    get isSuccess(): boolean {
        return this.pageState === "success";
    }

    get isFailure(): boolean {
        return this.pageState === "failure";
    }

    get orderId(): string | null {
        return this.apptData?.pgRefId ?? null;
    }

    get prefill(): PaymentPrefill {
        if (!this.apptData) return {};
        return {
            name: this.apptData.patientName,
            email: this.apptData.patientEmail ?? undefined,
            contact: this.apptData.patientPhone ?? undefined,
        };
    }
    //#endregion

    //#region Load Appointment
    async loadAppointment() {
        try {
            runInAction(() => {
                this.pageState = "loading";
                this.errorMessage = null;
            });

            const result = await getApptDetails(this.apptId);
            const details = result.getOrThrow();

            // Extract data from appointment details
            const data: ApptPaymentData = {
                apptId: details.apptId,
                apptCode: details.apptCode,
                apptUid: details.apptUid,
                patientName: details.patientInfo.name,
                patientPhone: details.patientInfo.phone,
                patientEmail: details.patientInfo.email,
                doctorName: formatFullName(details.doctorInfo.firstName, details.doctorInfo.lastName),
                doctorSpeciality: details.doctorInfo.speciality,
                doctorProfilePicUrl: details.doctorInfo.profilePictureUrl,
                consultationMode: details.consultationMode,
                appointmentDate: details.slotInfo.startsAt,
                appointmentStartTime: details.slotInfo.startsAt,
                appointmentEndTime: details.slotInfo.endsAt,
                paymentStatus: details.paymentInfo?.status ?? ApptPaymentStatus.PENDING,
                totalAmount: details.paymentInfo?.totalAmount ?? 0,
                pgRefId: details.paymentInfo?.pgRefId ?? null,
                isFreeAppointment: details.isFreeAppointment,
            };

            runInAction(() => {
                this.apptData = data;
            });

            // Validate and determine next state
            this.validateAndSetState(data, details.status.isCancelled);

        } catch (error) {
            const appError = toAppError(error);
            runInAction(() => {
                this.pageState = "error";
                this.errorMessage = appError.message ?? "Failed to load appointment details";
            });
        }
    }

    private validateAndSetState(data: ApptPaymentData, isCancelled: boolean) {
        // Check if cancelled
        if (isCancelled) {
            runInAction(() => {
                this.pageState = "cancelled";
            });
            return;
        }

        // Check if free appointment
        if (data.isFreeAppointment) {
            runInAction(() => {
                this.pageState = "free_appointment";
            });
            return;
        }

        // Check if already paid
        if (data.paymentStatus.value === ApptPaymentStatus.SUCCESS.value) {
            runInAction(() => {
                this.pageState = "already_paid";
            });
            return;
        }

        // Check if payment order exists
        if (!data.pgRefId) {
            runInAction(() => {
                this.pageState = "no_order_id";
            });
            return;
        }

        // All good - proceed to load SDK
        runInAction(() => {
            this.pageState = "loaded";
        });

        this.loadSdk();
    }
    //#endregion

    //#region SDK Loading
    loadSdk() {
        // Check if script already exists
        const existingScript = document.querySelector(`script[src="${RAZORPAY_SCRIPT_URL}"]`);

        if (existingScript) {
            runInAction(() => {
                this.pageState = "ready";
            });
            return;
        }

        runInAction(() => {
            this.pageState = "sdk_loading";
        });

        const script = document.createElement("script");
        script.src = RAZORPAY_SCRIPT_URL;
        script.async = true;

        script.onload = () => {
            runInAction(() => {
                this.pageState = "ready";
            });
        };

        script.onerror = () => {
            runInAction(() => {
                this.pageState = "failure";
                this.failureData = {
                    code: "SDK_LOAD_ERROR",
                    description: "Failed to load payment gateway. Please check your internet connection.",
                    source: "sdk",
                    step: "initialization",
                    reason: "script_load_failed"
                };
            });
        };

        document.body.appendChild(script);
        this.scriptElement = script;
    }
    //#endregion

    //#region Alert Interception
    private interceptAlerts() {
        this.originalAlert = window.alert;

        window.alert = (message: string) => {
            const lowerMessage = message?.toLowerCase() || "";

            const isRazorpayError = RAZORPAY_ALERT_PATTERNS.some(pattern =>
                lowerMessage.includes(pattern)
            );

            if (isRazorpayError || this.isProcessingRef) {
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

    private handleCheckoutError(message: string) {
        this.isProcessingRef = false;
        this.restoreAlerts();

        runInAction(() => {
            this.failureData = this.parseErrorMessage(message);
            this.pageState = "failure";
        });
    }

    private parseErrorMessage(message: string): PaymentFailureResponse {
        const lowerMessage = message?.toLowerCase() || "";

        if (lowerMessage.includes("already paid") || lowerMessage.includes("has been paid")) {
            return {
                code: "ORDER_ALREADY_PAID",
                description: "This order has already been paid. Please check your order status.",
                source: "order",
                step: "payment_initiation",
                reason: "order_already_paid"
            };
        }

        if (lowerMessage.includes("expired")) {
            return {
                code: "ORDER_EXPIRED",
                description: "This order has expired. Please create a new order to proceed.",
                source: "order",
                step: "payment_initiation",
                reason: "order_expired"
            };
        }

        if (lowerMessage.includes("not found") || lowerMessage.includes("invalid order")) {
            return {
                code: "ORDER_NOT_FOUND",
                description: "The order could not be found. Please verify the order ID.",
                source: "order",
                step: "payment_initiation",
                reason: "order_not_found"
            };
        }

        return {
            code: "CHECKOUT_ERROR",
            description: message || "Something went wrong while processing your payment. Please try again.",
            source: "checkout",
            step: "payment_initiation",
            reason: "checkout_failed"
        };
    }

    setFailure(data: PaymentFailureResponse) {
        this.failureData = data;
        this.pageState = "failure";
    }
    //#endregion

    //#region Payment Flow
    initiatePayment() {
        if (this.pageState !== "ready" || !window.Razorpay || !this.orderId) {
            console.warn("Payment cannot be initiated: SDK not ready or missing order ID");
            return;
        }

        runInAction(() => {
            this.pageState = "processing";
        });
        this.isProcessingRef = true;

        // Intercept alerts before opening checkout
        this.interceptAlerts();

        const options: RazorpayOptions = {
            key: RAZORPAY_KEY,
            order_id: this.orderId,
            handler: (response) => {
                this.isProcessingRef = false;
                this.restoreAlerts();
                runInAction(() => {
                    this.successData = {
                        razorpay_payment_id: response.razorpay_payment_id,
                        razorpay_order_id: response.razorpay_order_id,
                        razorpay_signature: response.razorpay_signature,
                    };
                    this.pageState = "success";
                });
                
                // Capture payment from the payment gateway and refresh the page
                this.capturePaymentAndReload();
            },
            prefill: this.prefill,
            theme: {
                color: DEFAULT_THEME_COLOR,
            },
            modal: {
                ondismiss: () => {
                    this.restoreAlerts();
                    if (this.isProcessingRef) {
                        this.isProcessingRef = false;
                        runInAction(() => {
                            this.pageState = "ready";
                        });
                    }
                },
            },
        };

        try {
            const rzp = new window.Razorpay(options);

            rzp.on("payment.failed", (response: unknown) => {
                const errorResponse = response as RazorpayErrorResponse;
                this.isProcessingRef = false;
                this.restoreAlerts();
                runInAction(() => {
                    this.failureData = {
                        code: errorResponse.error.code,
                        description: errorResponse.error.description,
                        source: errorResponse.error.source,
                        step: errorResponse.error.step,
                        reason: errorResponse.error.reason,
                    };
                    this.pageState = "failure";
                });
            });

            rzp.open();
        } catch (error) {
            this.handleCheckoutError(
                error instanceof Error ? error.message : "Failed to initialize payment"
            );
        }
    }

    retry() {
        runInAction(() => {
            this.failureData = null;
            this.pageState = "ready";
        });
    }

    /**
     * Capture payment status from the payment gateway and reload the page.
     * This method is called after Razorpay payment success to sync the 
     * payment status from LaserPay/Razorpay to our backend.
     */
    private async capturePaymentAndReload() {
        try {
            // Call the backend to capture payment status from PG
            await capturePayment(this.apptId);
        } catch (error) {
            // Even if capture fails, we still reload - the backend webhook will sync eventually
            console.error("Error capturing payment:", error);
        }
        
        // Reload the page after a short delay to show updated status
        setTimeout(() => {
            window.location.reload();
        }, 1500);
    }
    //#endregion

    //#region Cleanup
    dispose() {
        this.restoreAlerts();
    }
    //#endregion
}
