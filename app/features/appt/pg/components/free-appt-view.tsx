import { CheckCircle2 } from "lucide-react";
import { useApptPaymentStore } from "../context";

//#region Component
/**
 * View shown when the appointment is free (no payment required).
 */
export function FreeAppointmentView() {
    const store = useApptPaymentStore();
    const data = store.apptData;

    return (
        <div className="pg-card pg-animate-fade-in">
            <div className="pg-card-header">
                <div className="pg-icon-wrapper-success">
                    <CheckCircle2 />
                </div>
                <h2 className="pg-card-title">No Payment Needed</h2>
            </div>
            <div className="pg-card-content pg-content-center">
                <p className="pg-status-message">
                    Great news! This is a complimentary appointment — no payment required.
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
                    className="pg-btn-primary"
                >
                    Done
                </button>
            </div>
        </div>
    );
}
//#endregion
