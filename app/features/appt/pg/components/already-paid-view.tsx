import { CheckCircle2 } from "lucide-react";
import { useApptPaymentStore } from "../context";

//#region Component
/**
 * View shown when the appointment is already paid.
 */
export function AlreadyPaidView() {
    const store = useApptPaymentStore();
    const data = store.apptData;

    return (
        <div className="pg-card pg-animate-fade-in">
            <div className="pg-card-header">
                <div className="pg-icon-wrapper-success">
                    <CheckCircle2 />
                </div>
                <h2 className="pg-card-title">Payment Complete</h2>
            </div>
            <div className="pg-card-content pg-content-center">
                <p className="pg-status-message">
                    You've already paid for this appointment. You're all set!
                </p>
                {data && (
                    <div className="pg-detail-row">
                        <p className="pg-detail-row-label">Appointment ID</p>
                        <p className="pg-detail-row-value">{data.apptCode}</p>
                    </div>
                )}
            </div>
            <div className="pg-card-footer">
                <button
                    type="button"
                    onClick={() => window.close()}
                    className="pg-btn-success"
                >
                    Done
                </button>
            </div>
        </div>
    );
}
//#endregion
