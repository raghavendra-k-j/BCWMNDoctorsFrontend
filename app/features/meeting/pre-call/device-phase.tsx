/**
 * Device Setup Phase - Phase 2 of the pre-call flow
 * 
 * Shows camera preview and device test panel
 */

import { CallPreview } from "./call-preview";
import { DeviceStatusPanel } from "./device-status-panel";

//#region Main Component
/**
 * DeviceSetupPhase - Camera preview with device tests
 */
export function DeviceSetupPhase() {
    return (
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden gap-4 p-4 lg:p-6">
            {/* Camera Preview - Left side on desktop, top on mobile */}
            <div className="flex-1 flex items-center justify-center min-h-[280px] sm:min-h-[350px] lg:min-h-0">
                <CallPreview className="w-full h-full max-h-[50vh] lg:max-h-full rounded-2xl" />
            </div>

            {/* Device Status Panel - Right side on desktop, bottom on mobile */}
            <div className="lg:w-[340px] xl:w-[380px] shrink-0 flex">
                <DeviceStatusPanel className="w-full" />
            </div>
        </div>
    );
}
//#endregion
