import { useParams } from "react-router";
import { useRef, useEffect } from "react";
import { AlertCircle } from "lucide-react";
import { ApptPaymentStore } from "./store";
import { ApptPaymentContext } from "./context";
import { ApptPaymentView } from "./view";
import "./styles.css";

//#region Page Component
/**
 * Entry point for /pay-appointment/:apptId.
 * Handles store creation and initial data loading.
 */
export default function ApptPaymentPage() {
    const params = useParams<{ apptId: string }>();
    const apptId = params.apptId;

    if (!apptId) {
        return <ApptIdMissingView />;
    }

    return <ApptPaymentPageInner apptId={apptId} />;
}
//#endregion

//#region Inner Page Component
/**
 * Inner page component that sets up the MobX store and Context.
 */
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
/**
 * View displayed when no appointment ID is provided in the URL.
 */
function ApptIdMissingView() {
    return (
        <div className="pg-page-container">
            <div className="pg-card pg-animate-fade-in">
                <div className="pg-card-header">
                    <div className="pg-icon-wrapper-error">
                        <AlertCircle />
                    </div>
                    <h2 className="pg-card-title">Invalid Link</h2>
                </div>
                <div className="pg-card-content pg-content-center">
                    <p className="pg-status-message">
                        The appointment ID is missing from the URL. Please use the correct payment link.
                    </p>
                    <p className="pg-help-text">
                        If you received this link via SMS or email, please contact support.
                    </p>
                </div>
                <div className="pg-card-footer">
                    <button
                        type="button"
                        onClick={() => window.close()}
                        className="pg-btn-outline"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
//#endregion
