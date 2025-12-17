import { AlertCircle } from "lucide-react";

//#region Component
/**
 * View shown when the payment link has expired.
 */
export function ExpiredView() {
    return (
        <div className="pg-card-warning pg-animate-fade-in">
            <div className="pg-card-header">
                <div className="pg-icon-wrapper-warning">
                    <AlertCircle />
                </div>
                <h2 className="pg-card-title">Payment Link Expired</h2>
            </div>
            <div className="pg-card-content pg-content-center">
                <p className="pg-status-message">
                    This payment link has expired. Please request a new one.
                </p>
                <p className="pg-help-text">
                    Contact support if you need assistance.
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
