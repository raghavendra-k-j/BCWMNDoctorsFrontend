/// <reference path="../types.d.ts" />

import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";
import { useEffect } from "react";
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
                const activeShareUserId = store.activeShareUserId;
                const isSharingScreen = store.isSharingScreen;
                const hasPinned = store.pinnedParticipant !== null;

                if (activeShareUserId || isSharingScreen) {
                    return (
                        <div className={cn("relative w-full h-full p-2 sm:p-4 lg:p-6", className)}>
                            <ShareLayout />
                        </div>
                    );
                }

                return (
                    <div className={cn("relative w-full h-full p-2 sm:p-4 lg:p-6", className)}>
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
                const { cols, rows, gap } = getGridConfig(count);

                return (
                    <div
                        className={cn(
                            "grid w-full h-full",
                            cols,
                            rows,
                            gap
                        )}
                    >
                        {participants.map((p) => (
                            <GridTile key={p.userId} participant={p} />
                        ))}
                    </div>
                );
            }}
        </Observer>
    );
}

/**
 * Individual grid tile wrapper with proper sizing
 */
function GridTile({ participant }: { participant: any }) {
    return (
        <div className="w-full h-full min-h-0 min-w-0 flex items-center justify-center">
            <div className="w-full h-full max-h-full">
                <ParticipantTile participant={participant} />
            </div>
        </div>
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

                const hasOthers = others.length > 0;

                return (
                    <div className="flex flex-col lg:flex-row gap-3 sm:gap-4 w-full h-full overflow-hidden">
                        {/* Main Stage */}
                        <MainStage participant={pinned} hasOthers={hasOthers} />

                        {/* Sidebar / Bottom Strip */}
                        {hasOthers && <ThumbnailStrip participants={others} />}
                    </div>
                );
            }}
        </Observer>
    );
}

/**
 * Main spotlight stage for pinned participant
 */
function MainStage({ participant, hasOthers }: { participant: any; hasOthers: boolean }) {
    return (
        <div
            className={cn(
                "min-h-0 min-w-0 rounded-2xl sm:rounded-3xl overflow-hidden",
                "shadow-2xl ring-1 ring-white/5 bg-meeting-main",
                hasOthers ? "flex-1" : "w-full h-full"
            )}
        >
            <ParticipantTile
                participant={participant}
                isSpotlight
                className="h-full w-full"
            />
        </div>
    );
}

/**
 * Layout for screen sharing
 */
function ShareLayout() {
    const store = useMeetingStore();

    return (
        <Observer>
            {() => {
                const activeShareUserId = store.activeShareUserId;
                const isLocalSharing = store.isSharingScreen;
                const participants = store.participants;

                return (
                    <div className="flex flex-col lg:flex-row gap-3 sm:gap-4 w-full h-full overflow-hidden">
                        {/* Main Stage - Screen Share */}
                        <div className={cn(
                            "flex-1 min-h-0 min-w-0 rounded-2xl sm:rounded-3xl overflow-hidden",
                            "shadow-2xl ring-1 ring-white/5 bg-meeting-main relative"
                        )}>
                            {isLocalSharing ? (
                                <video id="share-video" className="w-full h-full object-contain" />
                            ) : (
                                <RemoteShareView userId={activeShareUserId} />
                            )}
                        </div>

                        {/* Sidebar - Participants */}
                        <ThumbnailStrip participants={participants} />
                    </div>
                );
            }}
        </Observer>
    );
}

function RemoteShareView({ userId }: { userId: number | null }) {
    const store = useMeetingStore();
    const containerId = "share-view-container";

    useEffect(() => {
        if (userId) {
            store.attachShareView(userId, containerId);
            return () => {
                store.detachShareView(userId);
            };
        }
    }, [userId, store]);

    return <div id={containerId} className="w-full h-full" />;
}

/**
 * Thumbnail strip for non-pinned participants
 */
function ThumbnailStrip({ participants }: { participants: any[] }) {
    const count = participants.length;
    const stripConfig = getThumbnailStripConfig(count);

    return (
        <div
            className={cn(
                "flex shrink-0",
                // Desktop: Vertical sidebar
                "lg:flex-col lg:w-64 xl:w-80 lg:h-full lg:overflow-y-auto",
                // Mobile/Tablet: Horizontal bottom strip
                "flex-row w-full overflow-x-auto",
                stripConfig.heightClass,
                stripConfig.gapClass,
                "scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent",
                "hover:scrollbar-thumb-white/20"
            )}
        >
            {participants.map((p) => (
                <ThumbnailTile
                    key={p.userId}
                    participant={p}
                    count={count}
                />
            ))}
        </div>
    );
}

/**
 * Individual thumbnail tile in the strip
 */
function ThumbnailTile({ participant, count }: { participant: any; count: number }) {
    const sizeConfig = getThumbnailSize(count);

    return (
        <div
            className={cn(
                "shrink-0 rounded-xl sm:rounded-2xl overflow-hidden",
                "ring-1 ring-white/5 bg-meeting-tile",
                // Desktop sizing
                "lg:w-full lg:aspect-video",
                // Mobile/Tablet sizing
                sizeConfig.widthClass,
                sizeConfig.heightClass
            )}
        >
            <ParticipantTile participant={participant} />
        </div>
    );
}

// ========================================
// Configuration Helpers
// ========================================

type GridConfig = {
    cols: string;
    rows: string;
    gap: string;
};

function getGridConfig(count: number): GridConfig {
    // 1 participant - Full screen
    if (count === 1) {
        return {
            cols: "grid-cols-1",
            rows: "grid-rows-1",
            gap: "gap-0"
        };
    }

    // 2 participants - Side by side on desktop, stacked on mobile
    if (count === 2) {
        return {
            cols: "grid-cols-1 sm:grid-cols-2",
            rows: "auto-rows-fr",
            gap: "gap-2 sm:gap-3 lg:gap-4"
        };
    }

    // 3-4 participants - 2x2 grid
    if (count <= 4) {
        return {
            cols: "grid-cols-2",
            rows: "auto-rows-fr",
            gap: "gap-2 sm:gap-3 lg:gap-4"
        };
    }

    // 5-6 participants - 2x3 on mobile, 3x2 on desktop
    if (count <= 6) {
        return {
            cols: "grid-cols-2 lg:grid-cols-3",
            rows: "auto-rows-fr",
            gap: "gap-2 sm:gap-3 lg:gap-4"
        };
    }

    // 7-9 participants - 3x3 grid
    if (count <= 9) {
        return {
            cols: "grid-cols-2 sm:grid-cols-3",
            rows: "auto-rows-fr",
            gap: "gap-2 sm:gap-3"
        };
    }

    // 10-12 participants - 3x4 on mobile, 4x3 on desktop
    if (count <= 12) {
        return {
            cols: "grid-cols-3 lg:grid-cols-4",
            rows: "auto-rows-fr",
            gap: "gap-2 sm:gap-3"
        };
    }

    // 13-16 participants - 4x4 grid
    if (count <= 16) {
        return {
            cols: "grid-cols-3 sm:grid-cols-4",
            rows: "auto-rows-fr",
            gap: "gap-2"
        };
    }

    // 17-25 participants - 5x5 grid
    if (count <= 25) {
        return {
            cols: "grid-cols-4 sm:grid-cols-5",
            rows: "auto-rows-fr",
            gap: "gap-1.5 sm:gap-2"
        };
    }

    // 25+ participants - Dense 6 column grid
    return {
        cols: "grid-cols-4 sm:grid-cols-5 lg:grid-cols-6",
        rows: "auto-rows-fr",
        gap: "gap-1 sm:gap-1.5"
    };
}

type ThumbnailStripConfig = {
    heightClass: string;
    gapClass: string;
};

function getThumbnailStripConfig(count: number): ThumbnailStripConfig {
    // Adjust strip height based on number of thumbnails
    if (count <= 2) {
        return {
            heightClass: "h-28 sm:h-36",
            gapClass: "gap-2 sm:gap-3"
        };
    }

    if (count <= 4) {
        return {
            heightClass: "h-32 sm:h-40",
            gapClass: "gap-2 sm:gap-3"
        };
    }

    // Many thumbnails - smaller strip
    return {
        heightClass: "h-28 sm:h-32",
        gapClass: "gap-1.5 sm:gap-2"
    };
}

type ThumbnailSize = {
    widthClass: string;
    heightClass: string;
};

function getThumbnailSize(count: number): ThumbnailSize {
    // Larger thumbnails for fewer participants
    if (count <= 2) {
        return {
            widthClass: "w-48 sm:w-56",
            heightClass: "h-full"
        };
    }

    if (count <= 4) {
        return {
            widthClass: "w-40 sm:w-48",
            heightClass: "h-full"
        };
    }

    if (count <= 8) {
        return {
            widthClass: "w-36 sm:w-40",
            heightClass: "h-full"
        };
    }

    // Many thumbnails - compact size
    return {
        widthClass: "w-32 sm:w-36",
        heightClass: "h-full"
    };
}