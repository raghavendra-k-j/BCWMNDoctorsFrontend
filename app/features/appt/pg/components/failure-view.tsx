import { XCircle } from "lucide-react";
import { useApptPaymentStore } from "../context";
import { AlreadyPaidView } from "./already-paid-view";
import { ExpiredView } from "./expired-view";

//#region Component
/**
 * View showing payment failure or error code messages.
 */
export function FailureView() {
    const store = useApptPaymentStore();
    const data = store.failureData;

    // Check for special cases
    const isAlreadyPaid = data?.code === "ORDER_ALREADY_PAID";
    const isExpired = data?.code === "ORDER_EXPIRED";

    if (isAlreadyPaid) {
        return <AlreadyPaidView />;
    }

    if (isExpired) {
        return <ExpiredView />;
    }

    // Generic failure
    return (
        <div className="pg-card pg-animate-fade-in">
            <div className="pg-card-header">
                <div className="pg-icon-wrapper-error">
                    <XCircle />
                </div>
                <h2 className="pg-card-title">Payment Failed</h2>
            </div>

            <div className="pg-card-content pg-content-center">
                <p className="pg-status-message">
                    {data?.description || "We couldn't process your payment. Please try again."}
                </p>
                {data?.code && data.code !== "CHECKOUT_ERROR" && (
                    <div className="pg-detail-row">
                        <p className="pg-detail-row-label">Error Code</p>
                        <p className="pg-detail-row-value">{data.code}</p>
                    </div>
                )}
            </div>

            <div className="pg-card-footer">
                <button
                    type="button"
                    onClick={() => store.retry()}
                    className="pg-btn-error"
                >
                    Try Again
                </button>
            </div>
        </div>
    );
}
//#endregion
