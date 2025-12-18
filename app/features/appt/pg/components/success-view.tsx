import { CheckCircle2 } from "lucide-react";
import { useApptPaymentStore } from "../context";

//#region Component
/**
 * View showing success message after payment.
 */
export function SuccessView() {
    const store = useApptPaymentStore();
    const data = store.successData!;
    const apptData = store.apptData;

    return (
        <div className="pg-card pg-animate-fade-in">
            <div className="pg-card-header">
                <div className="pg-icon-wrapper-success">
                    <CheckCircle2 />
                </div>
                <h2 className="pg-card-title">Payment Successful!</h2>
            </div>

            <div className="pg-card-content">
                <p className="pg-status-message" style={{ textAlign: 'center' }}>
                    Thank you! Your appointment is confirmed.
                </p>

                {apptData && (
                    <div className="pg-detail-row">
                        <p className="pg-detail-row-label">Appointment ID</p>
                        <p className="pg-detail-row-value">{apptData.apptCode}</p>
                    </div>
                )}
                <div className="pg-detail-row">
                    <p className="pg-detail-row-label">Payment Reference</p>
                    <p className="pg-detail-row-value">{data.razorpay_payment_id}</p>
                </div>

                <p className="pg-help-text" style={{ textAlign: 'center', marginTop: '1rem' }}>
                    Refreshing page...
                </p>
            </div>
        </div>
    );
}
//#endregion
