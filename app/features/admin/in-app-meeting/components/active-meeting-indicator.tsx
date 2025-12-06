"use client";

import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { Video } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useInAppMeetingStore } from "../context";
import styles from "./active-meeting-indicator.module.css";

/**
 * ActiveMeetingIndicator - Shows in the app bar when a meeting is active
 * 
 * Displays an animated video icon that pulses to indicate an active meeting.
 * Clicking on it maximizes the meeting to full screen.
 * 
 * @example
 * ```tsx
 * // In your app bar
 * <ActiveMeetingIndicator />
 * ```
 */
export function ActiveMeetingIndicator() {
    const store = useInAppMeetingStore();

    return (
        <Observer>
            {() => {
                // Only show when meeting is active but not in full screen
                if (!store.isActive || store.isFullScreen) {
                    return null;
                }

                return (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => store.maximize()}
                        className={cn(
                            "relative gap-2",
                            "text-white hover:text-white hover:bg-white/10",
                            styles.indicator
                        )}
                        aria-label="Return to meeting"
                    >
                        {/* Animated pulse ring */}
                        <span className={cn(
                            "absolute inset-0 rounded-md",
                            styles.pulseRing
                        )} />

                        {/* Video icon with animation */}
                        <Video className={cn("size-5", styles.videoIcon)} />

                        {/* Text */}
                        <span className="hidden sm:inline text-sm font-medium">
                            Meeting Active
                        </span>
                    </Button>
                );
            }}
        </Observer>
    );
}
