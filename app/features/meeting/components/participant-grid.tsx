/// <reference path="../types.d.ts" />

import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";
import { useMeetingStore } from "../context";
import { ParticipantTile } from "./participant-tile";

export type ParticipantGridProps = {
    className?: string;
};

/**
 * Responsive grid for meeting participants.
 * Adapts layout based on participant count and pinned state.
 */
export function ParticipantGrid({ className }: ParticipantGridProps) {
    const store = useMeetingStore();

    return (
        <Observer>
            {() => {
                const hasPinned = store.pinnedParticipant !== null;

                return (
                    <div className={cn("relative w-full h-full p-4", className)}>
                        {hasPinned ? <SpotlightLayout /> : <GridLayout />}
                    </div>
                );
            }}
        </Observer>
    );
}

/**
 * Standard grid layout for equal-sized tiles
 */
function GridLayout() {
    const store = useMeetingStore();

    return (
        <Observer>
            {() => {
                const participants = store.participants;
                const count = participants.length;

                return (
                    <div
                        className={cn(
                            "grid gap-4 w-full h-full content-center",
                            getGridConfig(count)
                        )}
                    >
                        {participants.map((p) => (
                            <div key={p.userId} className="w-full h-full min-h-0">
                                <ParticipantTile participant={p} />
                            </div>
                        ))}
                    </div>
                );
            }}
        </Observer>
    );
}

/**
 * Layout with one focused participant and a side/bottom strip for others
 */
function SpotlightLayout() {
    const store = useMeetingStore();

    return (
        <Observer>
            {() => {
                const pinned = store.pinnedParticipant;
                const others = store.unpinnedParticipants;

                if (!pinned) return null;

                return (
                    <div className="flex flex-col lg:flex-row gap-4 w-full h-full">
                        {/* Main Stage */}
                        <div className="flex-1 min-h-0 min-w-0 rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/5">
                            <ParticipantTile
                                participant={pinned}
                                isSpotlight
                                className="h-full w-full"
                            />
                        </div>

                        {/* Sidebar / Bottom Strip */}
                        {others.length > 0 && (
                            <div className={cn(
                                "flex gap-3",
                                "lg:flex-col lg:w-64 lg:h-full lg:overflow-y-auto", // Desktop sidebar
                                "flex-row w-full h-32 overflow-x-auto", // Mobile bottom strip
                                "scrollbar-hide"
                            )}>
                                {others.map((p) => (
                                    <div
                                        key={p.userId}
                                        className="shrink-0 aspect-video lg:w-full lg:h-auto rounded-xl overflow-hidden ring-1 ring-white/5"
                                    >
                                        <ParticipantTile participant={p} />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}

function getGridConfig(count: number): string {
    if (count === 1) return "grid-cols-1 max-w-4xl mx-auto aspect-video";
    if (count === 2) return "grid-cols-1 sm:grid-cols-2 aspect-[32/9] sm:aspect-auto";
    if (count <= 4) return "grid-cols-2 aspect-square sm:aspect-video";
    if (count <= 6) return "grid-cols-2 lg:grid-cols-3";
    if (count <= 9) return "grid-cols-3";
    return "grid-cols-3 lg:grid-cols-4";
}
