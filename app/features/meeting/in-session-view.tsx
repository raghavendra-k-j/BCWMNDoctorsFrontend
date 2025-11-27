/// <reference path="./types.d.ts" />

import { MeetingControls, ParticipantGrid } from "./components";
import "./styles.css";

/**
 * Modern teleconsultation in-session view.
 * - Clean, maximized video area
 * - Floating or docked controls
 */
export function InSessionView() {
    return (
        <div className="relative flex flex-col h-full w-full bg-neutral-900 overflow-hidden">
            {/* Main Participant Grid - fills available space */}
            <ParticipantGrid className="flex-1 min-h-0 w-full" />

            {/* Controls - overlay at bottom */}
            <div className="absolute bottom-6 left-0 right-0 flex justify-center z-10 pointer-events-none">
                <MeetingControls className="pointer-events-auto" />
            </div>
        </div>
    );
}
