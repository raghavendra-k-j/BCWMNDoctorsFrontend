import { Ban } from "lucide-react";
import { useApptPaymentStore } from "../context";

//#region Component
/**
 * View shown when the appointment has been cancelled.
 */
export function CancelledView() {
    const store = useApptPaymentStore();
    const data = store.apptData;

    return (
        <div className="pg-card pg-animate-fade-in">
            <div className="pg-card-header">
                <div className="pg-icon-wrapper-warning">
                    <Ban />
                </div>
                <h2 className="pg-card-title">Appointment Cancelled</h2>
            </div>
            <div className="pg-card-content pg-content-center">
                <p className="pg-status-message">
                    This appointment has been cancelled and payment is no longer available.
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
                    className="pg-btn-outline"
                >
                    Close
                </button>
            </div>
        </div>
    );
}
//#endregion
