import { XCircle } from "lucide-react";
import { useApptPaymentStore } from "../context";

//#region Component
/**
 * View shown when there is an error loading the appointment.
 */
export function ErrorView() {
    const store = useApptPaymentStore();

    return (
        <div className="pg-card pg-animate-fade-in">
            <div className="pg-card-header">
                <div className="pg-icon-wrapper-error">
                    <XCircle />
                </div>
                <h2 className="pg-card-title">Something Went Wrong</h2>
            </div>
            <div className="pg-card-content pg-content-center">
                <p className="pg-status-message">
                    {store.errorMessage || "We couldn't load your appointment. Please try again."}
                </p>
            </div>
            <div className="pg-card-footer">
                <button
                    type="button"
                    onClick={() => store.loadAppointment()}
                    className="pg-btn-primary"
                >
                    Try Again
                </button>
            </div>
        </div>
    );
}
//#endregion
