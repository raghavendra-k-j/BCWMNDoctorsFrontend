import { Loader2 } from "lucide-react";

//#region Component
/**
 * View shown while the appointment data is being fetched.
 */
export function LoadingView() {
    return (
        <div className="pg-card pg-animate-fade-in">
            <div className="pg-loader-wrapper">
                <Loader2 className="pg-spinner" />
                <p className="pg-loader-text">Loading your appointment...</p>
            </div>
        </div>
    );
}
//#endregion
