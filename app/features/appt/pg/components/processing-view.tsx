import { Loader2 } from "lucide-react";

//#region Component
/**
 * View showing processing state during payment interaction.
 */
export function ProcessingView() {
    return (
        <div className="pg-card pg-animate-fade-in">
            <div className="pg-loader-wrapper">
                <Loader2 className="pg-spinner" />
                <p className="pg-loader-text">Processing your payment...</p>
                <p className="pg-loader-subtext">Please complete payment in the popup window</p>
            </div>
        </div>
    );
}
//#endregion
