import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { Observer } from "mobx-react-lite";
import {
    ArrowRight,
    Calendar,
    CheckCircle2,
    Loader2,
    User,
    XCircle,
    AlertCircle,
    Ban
} from "lucide-react";
import { useApptPaymentStore } from "./context";
import styles from "./style.module.css";

//#region Main View
export function ApptPaymentView() {
    const store = useApptPaymentStore();

    return (
        <div className={styles.pageContainer}>
            <Observer>
                {() => {
                    switch (store.pageState) {
                        case "loading":
                        case "sdk_loading":
                            return <LoadingView />;
                        case "error":
                            return <ErrorView />;
                        case "already_paid":
                            return <AlreadyPaidView />;
                        case "free_appointment":
                            return <FreeAppointmentView />;
                        case "cancelled":
                            return <CancelledView />;
                        case "no_order_id":
                            return <NoOrderIdView />;
                        case "loaded":
                        case "ready":
                            return <PaymentReadyView />;
                        case "processing":
                            return <ProcessingView />;
                        case "success":
                            return <SuccessView />;
                        case "failure":
                            return <FailureView />;
                        default:
                            return <LoadingView />;
                    }
                }}
            </Observer>
        </div>
    );
}
//#endregion

//#region Loading View
function LoadingView() {
    return (
        <div className={`${styles.card} ${styles.animateFadeIn}`}>
            <div className={styles.loaderWrapper}>
                <Loader2 className={styles.spinner} />
                <p className={styles.loaderText}>Loading your appointment...</p>
            </div>
        </div>
    );
}
//#endregion

//#region Error View
function ErrorView() {
    const store = useApptPaymentStore();

    return (
        <div className={`${styles.card} ${styles.animateFadeIn}`}>
            <div className={styles.cardHeader}>
                <div className={styles.iconWrapperError}>
                    <XCircle />
                </div>
                <h2 className={styles.cardTitle}>Something Went Wrong</h2>
            </div>
            <div className={`${styles.cardContent} ${styles.contentCenter}`}>
                <p className={styles.statusMessage}>
                    {store.errorMessage || "We couldn't load your appointment. Please try again."}
                </p>
            </div>
            <div className={styles.cardFooter}>
                <button
                    type="button"
                    onClick={() => store.loadAppointment()}
                    className={styles.btnPrimary}
                >
                    Try Again
                </button>
            </div>
        </div>
    );
}
//#endregion

//#region Already Paid View
function AlreadyPaidView() {
    const store = useApptPaymentStore();
    const data = store.apptData;

    return (
        <div className={`${styles.card} ${styles.animateFadeIn}`}>
            <div className={styles.cardHeader}>
                <div className={styles.iconWrapperSuccess}>
                    <CheckCircle2 />
                </div>
                <h2 className={styles.cardTitle}>Payment Complete</h2>
            </div>
            <div className={`${styles.cardContent} ${styles.contentCenter}`}>
                <p className={styles.statusMessage}>
                    You've already paid for this appointment. You're all set!
                </p>
                {data && (
                    <div className={styles.detailRow}>
                        <p className={styles.detailRowLabel}>Appointment ID</p>
                        <p className={styles.detailRowValue}>{data.apptCode}</p>
                    </div>
                )}
            </div>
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

//#region Free Appointment View
function FreeAppointmentView() {
    const store = useApptPaymentStore();
    const data = store.apptData;

    return (
        <div className={`${styles.card} ${styles.animateFadeIn}`}>
            <div className={styles.cardHeader}>
                <div className={styles.iconWrapperSuccess}>
                    <CheckCircle2 />
                </div>
                <h2 className={styles.cardTitle}>No Payment Needed</h2>
            </div>
            <div className={`${styles.cardContent} ${styles.contentCenter}`}>
                <p className={styles.statusMessage}>
                    Great news! This is a complimentary appointment — no payment required.
                </p>
                {data && (
                    <div className={styles.detailRow}>
                        <p className={styles.detailRowLabel}>Appointment ID</p>
                        <p className={styles.detailRowValue}>{data.apptCode}</p>
                    </div>
                )}
            </div>
            <div className={styles.cardFooter}>
                <button
                    type="button"
                    onClick={() => window.close()}
                    className={styles.btnPrimary}
                >
                    Done
                </button>
            </div>
        </div>
    );
}
//#endregion

//#region Cancelled View
function CancelledView() {
    const store = useApptPaymentStore();
    const data = store.apptData;

    return (
        <div className={`${styles.card} ${styles.animateFadeIn}`}>
            <div className={styles.cardHeader}>
                <div className={styles.iconWrapperWarning}>
                    <Ban />
                </div>
                <h2 className={styles.cardTitle}>Appointment Cancelled</h2>
            </div>
            <div className={`${styles.cardContent} ${styles.contentCenter}`}>
                <p className={styles.statusMessage}>
                    This appointment has been cancelled and payment is no longer available.
                </p>
                {data && (
                    <div className={styles.detailRow}>
                        <p className={styles.detailRowLabel}>Appointment ID</p>
                        <p className={styles.detailRowValue}>{data.apptCode}</p>
                    </div>
                )}
            </div>
            <div className={styles.cardFooter}>
                <button
                    type="button"
                    onClick={() => window.close()}
                    className={styles.btnOutline}
                >
                    Close
                </button>
            </div>
        </div>
    );
}
//#endregion

//#region No Order ID View
function NoOrderIdView() {
    return (
        <div className={`${styles.card} ${styles.animateFadeIn}`}>
            <div className={styles.cardHeader}>
                <div className={styles.iconWrapperWarning}>
                    <AlertCircle />
                </div>
                <h2 className={styles.cardTitle}>Payment Not Ready</h2>
            </div>
            <div className={`${styles.cardContent} ${styles.contentCenter}`}>
                <p className={styles.statusMessage}>
                    We're still setting up your payment. Please try again in a few minutes.
                </p>
                <p className={styles.helpText}>
                    If this persists, please contact our support team.
                </p>
            </div>
            <div className={styles.cardFooter}>
                <button
                    type="button"
                    onClick={() => window.close()}
                    className={styles.btnOutline}
                >
                    Close
                </button>
            </div>
        </div>
    );
}
//#endregion

//#region Payment Ready View
function PaymentReadyView() {
    const store = useApptPaymentStore();
    const data = store.apptData!;

    return (
        <Observer>
            {() => (
                <div className={`${styles.card} ${styles.animateFadeIn}`}>
                    {/* Header */}
                    <div className={styles.cardHeader}>
                        <h2 className={styles.cardTitle}>Complete Your Payment</h2>
                    </div>

                    {/* Appointment Info */}
                    <div className={styles.cardContent}>
                        <div className={styles.appointmentInfo}>
                            {/* Doctor */}
                            <div className={styles.infoRow}>
                                <div className={styles.avatar}>
                                    {data.doctorProfilePicUrl ? (
                                        <img src={data.doctorProfilePicUrl} alt={data.doctorName} />
                                    ) : (
                                        <span className={styles.avatarFallback}>
                                            {data.doctorName.charAt(0)}
                                        </span>
                                    )}
                                </div>
                                <div className={styles.infoContent}>
                                    <p className={styles.infoLabel}>Doctor</p>
                                    <p className={styles.infoValue}>{data.doctorName}</p>
                                    {data.doctorSpeciality && (
                                        <p className={styles.infoSubtext}>{data.doctorSpeciality}</p>
                                    )}
                                </div>
                            </div>

                            {/* Patient */}
                            <div className={styles.infoRow}>
                                <div className={styles.infoIcon}>
                                    <User />
                                </div>
                                <div className={styles.infoContent}>
                                    <p className={styles.infoLabel}>Patient</p>
                                    <p className={styles.infoValue}>{data.patientName}</p>
                                </div>
                            </div>

                            {/* Date & Time */}
                            <div className={styles.infoRow}>
                                <div className={styles.infoIcon}>
                                    <Calendar />
                                </div>
                                <div className={styles.infoContent}>
                                    <p className={styles.infoLabel}>When</p>
                                    <p className={styles.infoValue}>
                                        {formatDate(data.appointmentDate)}
                                    </p>
                                    <p className={styles.infoSubtext}>
                                        {formatTime(data.appointmentStartTime)} – {formatTime(data.appointmentEndTime)}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Amount */}
                        <div className={styles.amountSection}>
                            <p className={styles.amountLabel}>Total Amount</p>
                            <p className={styles.amountValue}>
                                {formatAmtWithSymbol(data.totalAmount)}
                            </p>
                        </div>
                    </div>

                    {/* Pay Button */}
                    <div className={styles.cardFooter}>
                        <button
                            type="button"
                            onClick={() => store.initiatePayment()}
                            className={styles.btnPrimary}
                            disabled={store.pageState === "loaded"}
                        >
                            {store.pageState === "loaded" ? (
                                <>
                                    <Loader2 className={styles.spinner} style={{ width: 18, height: 18 }} />
                                    Preparing...
                                </>
                            ) : (
                                <>
                                    Pay Now
                                    <ArrowRight size={18} />
                                </>
                            )}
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
                <p className={styles.loaderText}>Processing your payment...</p>
                <p className={styles.loaderSubtext}>Please complete payment in the popup window</p>
            </div>
        </div>
    );
}
//#endregion

//#region Success View
function SuccessView() {
    const store = useApptPaymentStore();
    const data = store.successData!;
    const apptData = store.apptData;

    return (
        <div className={`${styles.cardSuccess} ${styles.animateFadeIn}`}>
            <div className={styles.cardHeader}>
                <div className={styles.iconWrapperSuccess}>
                    <CheckCircle2 />
                </div>
                <h2 className={styles.cardTitle}>Payment Successful!</h2>
            </div>

            <div className={styles.cardContent}>
                <p className={styles.statusMessage} style={{ textAlign: 'center' }}>
                    Thank you! Your appointment is confirmed.
                </p>
                
                {apptData && (
                    <div className={styles.detailRow}>
                        <p className={styles.detailRowLabel}>Appointment ID</p>
                        <p className={styles.detailRowValue}>{apptData.apptCode}</p>
                    </div>
                )}
                <div className={styles.detailRow}>
                    <p className={styles.detailRowLabel}>Payment Reference</p>
                    <p className={styles.detailRowValue}>{data.razorpay_payment_id}</p>
                </div>
                
                <p className={styles.helpText} style={{ textAlign: 'center', marginTop: '1rem' }}>
                    Refreshing page...
                </p>
            </div>
        </div>
    );
}
//#endregion

//#region Failure View
function FailureView() {
    const store = useApptPaymentStore();
    const data = store.failureData;

    // Check for special cases
    const isAlreadyPaid = data?.code === "ORDER_ALREADY_PAID";
    const isExpired = data?.code === "ORDER_EXPIRED";

    if (isAlreadyPaid) {
        return <AlreadyPaidView />;
    }

    if (isExpired) {
        return (
            <div className={`${styles.cardWarning} ${styles.animateFadeIn}`}>
                <div className={styles.cardHeader}>
                    <div className={styles.iconWrapperWarning}>
                        <AlertCircle />
                    </div>
                    <h2 className={styles.cardTitle}>Payment Link Expired</h2>
                </div>
                <div className={`${styles.cardContent} ${styles.contentCenter}`}>
                    <p className={styles.statusMessage}>
                        This payment link has expired. Please request a new one.
                    </p>
                    <p className={styles.helpText}>
                        Contact support if you need assistance.
                    </p>
                </div>
                <div className={styles.cardFooter}>
                    <button
                        type="button"
                        onClick={() => window.close()}
                        className={styles.btnOutline}
                    >
                        Close
                    </button>
                </div>
            </div>
        );
    }

    // Generic failure
    return (
        <div className={`${styles.cardError} ${styles.animateFadeIn}`}>
            <div className={styles.cardHeader}>
                <div className={styles.iconWrapperError}>
                    <XCircle />
                </div>
                <h2 className={styles.cardTitle}>Payment Failed</h2>
            </div>

            <div className={`${styles.cardContent} ${styles.contentCenter}`}>
                <p className={styles.statusMessage}>
                    {data?.description || "We couldn't process your payment. Please try again."}
                </p>
                {data?.code && data.code !== "CHECKOUT_ERROR" && (
                    <div className={styles.detailRow}>
                        <p className={styles.detailRowLabel}>Error Code</p>
                        <p className={styles.detailRowValue}>{data.code}</p>
                    </div>
                )}
            </div>

            <div className={styles.cardFooter}>
                <button
                    type="button"
                    onClick={() => store.retry()}
                    className={styles.btnError}
                >
                    Try Again
                </button>
            </div>
        </div>
    );
}
//#endregion
