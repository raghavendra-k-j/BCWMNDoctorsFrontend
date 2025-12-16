import { useEffect, useRef } from "react";
import { Observer } from "mobx-react-lite";
import { CheckCircle2, XCircle, Loader2, CreditCard, AlertCircle, ArrowRight } from "lucide-react";
import type { PaymentViewProps } from "./models";
import { PaymentStore } from "./store";
import { PaymentContext, usePaymentStore } from "./context";
import styles from "./style.module.css";

//#region Main View
/**
 * PaymentView - Reusable, source-agnostic payment component
 * 
 * Accepts all configuration externally (razorpayKey, orderId, prefill, theme).
 * Can be used from URL params or programmatically from any component.
 * 
 * All logic is handled by PaymentStore; this view only renders UI.
 */
export default function PaymentView(props: PaymentViewProps) {
    const storeRef = useRef<PaymentStore | null>(null);

    // Create store instance with external params
    if (!storeRef.current) {
        storeRef.current = new PaymentStore(props);
    }
    const store = storeRef.current;

    // Load SDK on mount
    useEffect(() => {
        store.loadSdk();
        return () => store.dispose();
    }, [store]);

    return (
        <PaymentContext.Provider value={store}>
            <div className={styles.pageContainer}>
                <Observer>
                    {() => (
                        <>
                            {store.isLoading && <LoadingView />}
                            {store.isReady && <PayButtonView />}
                            {store.isProcessing && <ProcessingView />}
                            {store.isSuccess && <SuccessView />}
                            {store.isFailure && <FailureView />}
                        </>
                    )}
                </Observer>
            </div>
        </PaymentContext.Provider>
    );
}
//#endregion

//#region Loading View
function LoadingView() {
    return (
        <div className={`${styles.card} ${styles.animateFadeIn}`}>
            <div className={styles.loaderWrapper}>
                <Loader2 className={styles.spinner} />
                <p className={styles.loaderText}>Preparing payment gateway...</p>
            </div>
        </div>
    );
}
//#endregion

//#region Pay Button View
function PayButtonView() {
    const store = usePaymentStore();

    return (
        <Observer>
            {() => (
                <div className={`${styles.card} ${styles.animateFadeIn}`}>
                    {/* Header */}
                    <div className={styles.cardHeader}>
                        <div className={styles.iconWrapper}>
                            <CreditCard />
                        </div>
                        <h2 className={styles.cardTitle}>Complete Payment</h2>
                    </div>

                    {/* Content */}
                    <div className={`${styles.cardContent} ${styles.contentTextCenter}`}>
                        <p className={styles.description}>
                            Click below to proceed with your payment securely via Razorpay.
                        </p>

                        {/* Order ID */}
                        <div className={styles.detailRow}>
                            <p className={styles.detailRowLabel}>Order ID</p>
                            <p className={styles.detailRowValue}>{store.orderId}</p>
                        </div>

                        {/* Customer Name (if available) */}
                        {store.prefill.name && (
                            <div className={styles.detailRow}>
                                <p className={styles.detailRowLabel}>Customer</p>
                                <p className={styles.detailRowValue}>{store.prefill.name}</p>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className={styles.cardFooter}>
                        <button
                            type="button"
                            onClick={() => store.initiatePayment()}
                            className={styles.btnPrimary}
                        >
                            Pay Now
                            <ArrowRight size={18} />
                        </button>
                    </div>
                </div>
            )}
        </Observer>
    );
}
//#endregion

//#region Processing View
function ProcessingView() {
    return (
        <div className={`${styles.card} ${styles.animateFadeIn}`}>
            <div className={styles.loaderWrapper}>
                <Loader2 className={styles.spinner} />
                <p className={styles.loaderText}>Processing payment...</p>
                <p className={styles.loaderSubtext}>Please complete the payment in the popup</p>
            </div>
        </div>
    );
}
//#endregion

//#region Success View
function SuccessView() {
    const store = usePaymentStore();
    const data = store.successData!;

    return (
        <div className={`${styles.cardSuccess} ${styles.animateFadeIn}`}>
            {/* Header */}
            <div className={styles.cardHeader}>
                <div className={styles.iconWrapperSuccess}>
                    <CheckCircle2 />
                </div>
                <h2 className={styles.cardTitle}>Payment Successful!</h2>
            </div>

            {/* Content */}
            <div className={styles.cardContent}>
                <div className={styles.detailStack}>
                    <DetailRow label="Payment ID" value={data.razorpay_payment_id} />
                    <DetailRow label="Order ID" value={data.razorpay_order_id} />
                    <DetailRow label="Signature" value={data.razorpay_signature} truncate />
                </div>
            </div>

            {/* Footer */}
            <div className={styles.cardFooter}>
                <button
                    type="button"
                    onClick={() => window.close()}
                    className={styles.btnSuccess}
                >
                    Done
                </button>
            </div>
        </div>
    );
}
//#endregion

//#region Failure View
function FailureView() {
    const store = usePaymentStore();
    const data = store.failureData;
    
    // Determine error type for specialized UI
    const isAlreadyPaid = data?.code === "ORDER_ALREADY_PAID";
    const isExpired = data?.code === "ORDER_EXPIRED";
    const isNotFound = data?.code === "ORDER_NOT_FOUND";
    
    // Already paid orders should show a success-like info message
    if (isAlreadyPaid) {
        return <AlreadyPaidView description={data?.description} />;
    }
    
    // Expired orders show a warning
    if (isExpired) {
        return <OrderExpiredView description={data?.description} />;
    }
    
    // Not found orders
    if (isNotFound) {
        return <OrderNotFoundView description={data?.description} />;
    }

    // Generic failure
    return (
        <div className={`${styles.cardError} ${styles.animateFadeIn}`}>
            {/* Header */}
            <div className={styles.cardHeader}>
                <div className={styles.iconWrapperError}>
                    <XCircle />
                </div>
                <h2 className={styles.cardTitle}>Payment Failed</h2>
            </div>

            {/* Content */}
            <div className={`${styles.cardContent} ${styles.contentTextCenter}`}>
                {data ? (
                    <>
                        <p className={`${styles.statusMessage} ${styles.statusMessageError}`}>
                            {data.description}
                        </p>
                        <div className={styles.errorContainer}>
                            <div className={styles.detailStack}>
                                <DetailRow label="Error Code" value={data.code} />
                                <DetailRow label="Reason" value={data.reason} />
                            </div>
                        </div>
                    </>
                ) : (
                    <p className={styles.description}>
                        Something went wrong. Please try again.
                    </p>
                )}
            </div>

            {/* Footer */}
            <div className={styles.cardFooter}>
                <button
                    type="button"
                    onClick={() => store.retry()}
                    className={styles.btnError}
                >
                    Retry Payment
                </button>
            </div>
        </div>
    );
}
//#endregion

//#region Already Paid View
function AlreadyPaidView({ description }: { description?: string }) {
    return (
        <div className={`${styles.cardInfo} ${styles.animateFadeIn}`}>
            {/* Header */}
            <div className={styles.cardHeader}>
                <div className={styles.iconWrapperInfo}>
                    <CheckCircle2 />
                </div>
                <h2 className={styles.cardTitle}>Already Paid</h2>
            </div>

            {/* Content */}
            <div className={`${styles.cardContent} ${styles.contentTextCenter}`}>
                <p className={`${styles.statusMessage} ${styles.statusMessageInfo}`}>
                    {description || "This order has already been paid."}
                </p>
                <p className={styles.helpText}>
                    No further action is required. You can close this page.
                </p>
            </div>

            {/* Footer */}
            <div className={styles.cardFooter}>
                <button
                    type="button"
                    onClick={() => window.close()}
                    className={styles.btnInfo}
                >
                    Close
                </button>
            </div>
        </div>
    );
}
//#endregion

//#region Order Expired View
function OrderExpiredView({ description }: { description?: string }) {
    return (
        <div className={`${styles.cardWarning} ${styles.animateFadeIn}`}>
            {/* Header */}
            <div className={styles.cardHeader}>
                <div className={styles.iconWrapperWarning}>
                    <AlertCircle />
                </div>
                <h2 className={styles.cardTitle}>Order Expired</h2>
            </div>

            {/* Content */}
            <div className={`${styles.cardContent} ${styles.contentTextCenter}`}>
                <p className={`${styles.statusMessage} ${styles.statusMessageWarning}`}>
                    {description || "This order has expired."}
                </p>
                <p className={styles.helpText}>
                    Please create a new order to proceed with payment.
                </p>
            </div>

            {/* Footer */}
            <div className={styles.cardFooter}>
                <button
                    type="button"
                    onClick={() => window.close()}
                    className={styles.btnWarning}
                >
                    Close
                </button>
            </div>
        </div>
    );
}
//#endregion

//#region Order Not Found View
function OrderNotFoundView({ description }: { description?: string }) {
    return (
        <div className={`${styles.cardMuted} ${styles.animateFadeIn}`}>
            {/* Header */}
            <div className={styles.cardHeader}>
                <div className={styles.iconWrapperMuted}>
                    <AlertCircle />
                </div>
                <h2 className={styles.cardTitle}>Order Not Found</h2>
            </div>

            {/* Content */}
            <div className={`${styles.cardContent} ${styles.contentTextCenter}`}>
                <p className={`${styles.statusMessage} ${styles.statusMessageMuted}`}>
                    {description || "The order could not be found."}
                </p>
                <p className={styles.helpText}>
                    Please verify the order ID and try again.
                </p>
            </div>

            {/* Footer */}
            <div className={styles.cardFooter}>
                <button
                    type="button"
                    onClick={() => window.close()}
                    className={styles.btnMuted}
                >
                    Close
                </button>
            </div>
        </div>
    );
}
//#endregion

//#region Detail Row
function DetailRow({ label, value, truncate }: { label: string; value: string; truncate?: boolean }) {
    return (
        <div className={styles.detailRow}>
            <p className={styles.detailRowLabel}>{label}</p>
            <p className={truncate ? styles.detailRowValueTruncate : styles.detailRowValue}>
                {value}
            </p>
        </div>
    );
}
//#endregion
