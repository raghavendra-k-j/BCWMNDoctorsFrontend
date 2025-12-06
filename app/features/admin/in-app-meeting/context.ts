import { createContext, useContext } from "react";
import { InAppMeetingStore } from "./store";

/**
 * Context for the InAppMeetingStore
 */
export const InAppMeetingContext = createContext<InAppMeetingStore | null>(null);

/**
 * Hook to access the InAppMeetingStore
 * Must be used within an InAppMeetingProvider
 * 
 * @example
 * ```tsx
 * const inAppMeetingStore = useInAppMeetingStore();
 * 
 * // Join a meeting
 * inAppMeetingStore.joinMeeting("meeting-link-123");
 * 
 * // Check if meeting is active
 * if (inAppMeetingStore.isActive) {
 *     console.log("Meeting in progress");
 * }
 * ```
 */
export function useInAppMeetingStore(): InAppMeetingStore {
    const store = useContext(InAppMeetingContext);
    if (!store) {
        throw new Error("useInAppMeetingStore must be used within an InAppMeetingProvider");
    }
    return store;
}
