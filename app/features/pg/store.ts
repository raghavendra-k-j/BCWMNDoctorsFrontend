import { makeObservable, observable, action, runInAction, computed } from "mobx";
import type { 
    PaymentStatus, 
    PaymentSuccessResponse, 
    PaymentFailureResponse, 
    PaymentStoreParams,
    PaymentPrefill,
    PaymentTheme
} from "./models";
import type { RazorpayOptions, RazorpayErrorResponse } from "./pg.d";
import { RAZORPAY_SCRIPT_URL, DEFAULT_THEME_COLOR, RAZORPAY_ALERT_PATTERNS } from "./constants";


/**
 * PaymentStore manages the entire payment flow including:
 * - Razorpay SDK loading
 * - Payment initialization and processing
 * - Success/failure handling
 * - Intercepting browser alerts from Razorpay for better UX
 * 
 * All logic is centralized here; the view only handles UI rendering.
 */
export class PaymentStore {
    //#region Properties
    
    // Configuration (from external source)
    readonly razorpayKey: string;
    readonly orderId: string;
    readonly prefill: PaymentPrefill;
    readonly theme: PaymentTheme;

    // State
    status: PaymentStatus = "idle";
    successData: PaymentSuccessResponse | null = null;
    failureData: PaymentFailureResponse | null = null;

    // Internal
    private isProcessingRef = false;
    private scriptElement: HTMLScriptElement | null = null;
    private originalAlert: typeof window.alert | null = null;

    //#endregion

    //#region Initialization
    constructor(params: PaymentStoreParams) {
        this.razorpayKey = params.razorpayKey;
        this.orderId = params.orderId;
        this.prefill = params.prefill ?? {};
        this.theme = params.theme ?? { color: DEFAULT_THEME_COLOR };

        makeObservable(this, {
            status: observable,
            successData: observable.ref,
            failureData: observable.ref,
            isLoading: computed,
            isReady: computed,
            isProcessing: computed,
            isSuccess: computed,
            isFailure: computed,
            loadSdk: action,
            initiatePayment: action,
            retry: action,
            setFailure: action,
        });
    }
    //#endregion

    //#region Computed Properties
    get isLoading(): boolean {
        return this.status === "idle" || this.status === "loading_sdk";
    }

    get isReady(): boolean {
        return this.status === "ready";
    }

    get isProcessing(): boolean {
        return this.status === "processing";
    }

    get isSuccess(): boolean {
        return this.status === "success";
    }

    get isFailure(): boolean {
        return this.status === "failure";
    }

    get themeColor(): string {
        return this.theme.color ?? DEFAULT_THEME_COLOR;
    }
    //#endregion

    //#region Alert Interception
    /**
     * Intercepts browser alert() calls from Razorpay to capture error messages
     * and show our own user-friendly UI instead of the ugly browser alert.
     */
    private interceptAlerts() {
        this.originalAlert = window.alert;
        
        window.alert = (message: string) => {
            const lowerMessage = message?.toLowerCase() || "";
            
            // Check if this is a Razorpay-related error message
            const isRazorpayError = RAZORPAY_ALERT_PATTERNS.some(pattern => 
                lowerMessage.includes(pattern)
            );

            if (isRazorpayError || this.isProcessingRef) {
                // Intercept and handle with our UI
                this.handleCheckoutError(message);
            } else {
                // Not a Razorpay error, show normal alert
                this.originalAlert?.(message);
            }
        };
    }

    /**
     * Restores the original browser alert function
     */
    private restoreAlerts() {
        if (this.originalAlert) {
            window.alert = this.originalAlert;
            this.originalAlert = null;
        }
    }

    /**
     * Handles checkout errors intercepted from alerts or events
     */
    private handleCheckoutError(message: string) {
        this.isProcessingRef = false;
        this.restoreAlerts();
        
        runInAction(() => {
            this.failureData = this.parseErrorMessage(message);
            this.status = "failure";
        });
    }

    /**
     * Parses error message into a structured failure response
     */
    private parseErrorMessage(message: string): PaymentFailureResponse {
        const lowerMessage = message?.toLowerCase() || "";
        
        // Determine error type based on message content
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
        
        // Generic error
        return {
            code: "CHECKOUT_ERROR",
            description: message || "Something went wrong while processing your payment. Please try again.",
            source: "checkout",
            step: "payment_initiation",
            reason: "checkout_failed"
        };
    }

    /**
     * Action to set failure state (used by alert interceptor)
     */
    setFailure(data: PaymentFailureResponse) {
        this.failureData = data;
        this.status = "failure";
    }
    //#endregion

    //#region SDK Loading
    loadSdk() {
        // Check if script already exists
        const existingScript = document.querySelector(`script[src="${RAZORPAY_SCRIPT_URL}"]`);

        if (existingScript) {
            runInAction(() => {
                this.status = "ready";
            });
            return;
        }

        runInAction(() => {
            this.status = "loading_sdk";
        });

        const script = document.createElement("script");
        script.src = RAZORPAY_SCRIPT_URL;
        script.async = true;

        script.onload = () => {
            runInAction(() => {
                this.status = "ready";
            });
        };

        script.onerror = () => {
            runInAction(() => {
                this.status = "failure";
                this.failureData = {
                    code: "SDK_LOAD_ERROR",
                    description: "Failed to load Razorpay SDK. Please check your internet connection.",
                    source: "sdk",
                    step: "initialization",
                    reason: "script_load_failed"
                };
            });
        };

        document.body.appendChild(script);
        this.scriptElement = script;
    }

    /**
     * Cleanup on unmount
     */
    dispose() {
        this.restoreAlerts();
    }
    //#endregion

    //#region Payment Flow
    initiatePayment() {
        if (this.status !== "ready" || !window.Razorpay) {
            console.warn("Payment cannot be initiated: SDK not ready");
            return;
        }

        runInAction(() => {
            this.status = "processing";
        });
        this.isProcessingRef = true;

        // Intercept alerts before opening checkout
        this.interceptAlerts();

        const options: RazorpayOptions = {
            key: this.razorpayKey,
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
                    this.status = "success";
                });
            },
            prefill: this.prefill,
            theme: {
                color: this.themeColor,
            },
            modal: {
                ondismiss: () => {
                    this.restoreAlerts();
                    if (this.isProcessingRef) {
                        this.isProcessingRef = false;
                        runInAction(() => {
                            this.status = "ready";
                        });
                    }
                },
            },
        };

        try {
            const rzp = new window.Razorpay(options);

            // Listen for payment failures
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
                    this.status = "failure";
                });
            });

            rzp.open();
        } catch (error) {
            // Handle any errors during Razorpay initialization
            this.handleCheckoutError(
                error instanceof Error ? error.message : "Failed to initialize payment"
            );
        }
    }

    retry() {
        runInAction(() => {
            this.failureData = null;
            this.status = "ready";
        });
    }
    //#endregion
}
