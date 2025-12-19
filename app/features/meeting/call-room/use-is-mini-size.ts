import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MINI_PLAYER_HEIGHT_THRESHOLD, MINI_PLAYER_WIDTH_THRESHOLD } from "../constants";

/**
 * Hook to detect if the current window/container is small enough to show the mini view.
 * Returns true when width < MINI_PLAYER_WIDTH_THRESHOLD OR height < MINI_PLAYER_HEIGHT_THRESHOLD
 * 
 * This hook properly handles PiP (Picture-in-Picture) windows by using a ref
 * to determine the correct window context the component is rendered in.
 */
export function useIsMiniSize(): { isMiniSize: boolean; containerRef: React.RefObject<HTMLDivElement | null> } {
    const [isMiniSize, setIsMiniSize] = useState(false);
    const containerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const checkSize = () => {
            // Get the correct window from the ref's ownerDocument
            const currentWindow = containerRef.current?.ownerDocument?.defaultView ?? window;
            const width = currentWindow.innerWidth;
            const height = currentWindow.innerHeight;
            setIsMiniSize(width < MINI_PLAYER_WIDTH_THRESHOLD || height < MINI_PLAYER_HEIGHT_THRESHOLD);
        };

        // Check initial size
        checkSize();

        // Get the correct window to attach listeners to
        const currentWindow = containerRef.current?.ownerDocument?.defaultView ?? window;

        // Add resize listener to the correct window
        currentWindow.addEventListener('resize', checkSize);
        return () => currentWindow.removeEventListener('resize', checkSize);
    }, []);

    // Re-run effect when containerRef changes (e.g., when moving to PiP)
    useLayoutEffect(() => {
        if (!containerRef.current) return;

        const checkSize = () => {
            const currentWindow = containerRef.current?.ownerDocument?.defaultView ?? window;
            const width = currentWindow.innerWidth;
            const height = currentWindow.innerHeight;
            setIsMiniSize(width < MINI_PLAYER_WIDTH_THRESHOLD || height < MINI_PLAYER_HEIGHT_THRESHOLD);
        };

        // Check size immediately when mounted/moved
        checkSize();

        const currentWindow = containerRef.current.ownerDocument?.defaultView ?? window;
        currentWindow.addEventListener('resize', checkSize);
        return () => currentWindow.removeEventListener('resize', checkSize);
    });

    return { isMiniSize, containerRef };
}
