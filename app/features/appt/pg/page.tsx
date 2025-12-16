import { useParams } from "react-router";
import { useRef, useEffect } from "react";
import { AlertCircle } from "lucide-react";
import { ApptPaymentStore } from "./store";
import { ApptPaymentContext } from "./context";
import { ApptPaymentView } from "./view";
import styles from "./style.module.css";

/**
 * ApptPaymentPage - Entry point for /pay-appointment/:apptId
 * 
 * Extracts apptId from URL, creates the payment store, and renders the payment view.
 * This page is designed to work without authentication (patient accesses via link).
 */
export default function ApptPaymentPage() {
    const params = useParams<{ apptId: string }>();
    const apptId = params.apptId;

    if (!apptId) {
        return <ApptIdMissingView />;
    }

    return <ApptPaymentPageInner apptId={apptId} />;
}

//#region Inner Page Component
function ApptPaymentPageInner({ apptId }: { apptId: string }) {
    const storeRef = useRef<ApptPaymentStore | null>(null);

    // Create store instance
    if (!storeRef.current || storeRef.current.apptId !== apptId) {
        storeRef.current = new ApptPaymentStore({ apptId });
    }
    const store = storeRef.current;

    // Load appointment on mount
    useEffect(() => {
        store.loadAppointment();
        return () => store.dispose();
    }, [store]);

    return (
        <ApptPaymentContext.Provider value={store}>
            <ApptPaymentView />
        </ApptPaymentContext.Provider>
    );
}
//#endregion

//#region Appt ID Missing View
function ApptIdMissingView() {
    return (
        <div className={styles.pageContainer}>
            <div className={`${styles.card} ${styles.animateFadeIn}`}>
                <div className={styles.cardHeader}>
                    <div className={styles.iconWrapperError}>
                        <AlertCircle />
                    </div>
                    <h2 className={styles.cardTitle}>Invalid Link</h2>
                </div>
                <div className={`${styles.cardContent} ${styles.contentCenter}`}>
                    <p className={styles.statusMessage}>
                        The appointment ID is missing from the URL. Please use the correct payment link.
                    </p>
                    <p className={styles.helpText}>
                        If you received this link via SMS or email, please contact support.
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
        </div>
    );
}
//#endregion
