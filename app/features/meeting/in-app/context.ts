import { createContext, useContext } from "react";
import type { InAppMeetingStore } from "./store";

export const InAppMeetingContext = createContext<InAppMeetingStore | null>(null);

export function useInAppMeetingStore(): InAppMeetingStore {
    const store = useContext(InAppMeetingContext);
    if (!store) {
        throw new Error("useInAppMeetingStore must be used within an InAppMeetingProvider");
    }
    return store;
}

/**
 * Safe hook that returns null if not within InAppMeetingProvider.
 * Use this in components that need to optionally access the store.
 */
export function useOptionalInAppMeetingStore(): InAppMeetingStore | null {
    return useContext(InAppMeetingContext);
}
