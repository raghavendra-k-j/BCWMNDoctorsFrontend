import { AlertCircle } from "lucide-react";

//#region Component
/**
 * View shown when the payment order ID is missing or not ready.
 */
export function NoOrderIdView() {
    return (
        <div className="pg-card pg-animate-fade-in">
            <div className="pg-card-header">
                <div className="pg-icon-wrapper-warning">
                    <AlertCircle />
                </div>
                <h2 className="pg-card-title">Payment Not Ready</h2>
            </div>
            <div className="pg-card-content pg-content-center">
                <p className="pg-status-message">
                    We're still setting up your payment. Please try again in a few minutes.
                </p>
                <p className="pg-help-text">
                    If this persists, please contact our support team.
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
    );
}
//#endregion
