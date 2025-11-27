/// <reference path="./types.d.ts" />

import { MeetingControls, ParticipantGrid } from "./components";
import "./styles.css";

export function InSessionView() {
    return (
        <div className="flex flex-col h-full w-full bg-[#0c0a09] overflow-hidden">
            {/* Main Area */}
            <div className="flex-1 min-h-0 w-full">
                <div className="relative w-full h-full bg-[#1c1917] rounded-2xl sm:rounded-3xl border border-white/5 overflow-hidden shadow-2xl ring-1 ring-white/5">
                    <ParticipantGrid className="w-full h-full" />
                </div>
            </div>

            {/* Meeting Controls */}
            <MeetingControls />
        </div>
    );
}