import { useEffect, useRef } from "react";
import type { CallRoomStore } from "../store";

export interface LocalScreenSharePreviewProps {
    callRoomStore: CallRoomStore;
}

/**
 * Displays the local user's screen share in the meeting.
 *
 * This component handles displaying the current user's screen share by retrieving
 * the share element from the spotlight store and attaching it to the DOM container.
 * It manages the element's styling and lifecycle to ensure proper display.
 */
export function LocalScreenSharePreview({ callRoomStore }: LocalScreenSharePreviewProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const spotlightStore = callRoomStore.spotlightStore;

    useEffect(() => {
        const container = containerRef.current;
        const element = spotlightStore.getLocalShareElement();

        if (container && element) {
            // Style the share element to fill the container properly
            element.style.width = "100%";
            element.style.height = "100%";
            element.style.objectFit = "contain";

            // Append the share element to the container for display
            container.appendChild(element);
        }

        return () => {
            // Clean up: Remove the element from the container when component unmounts
            // Only remove if it's still a child to avoid errors
            if (container && element && container.contains(element)) {
                container.removeChild(element);
            }
        };
    }, [spotlightStore]);

    return <div ref={containerRef} className="w-full h-full" />;
}
