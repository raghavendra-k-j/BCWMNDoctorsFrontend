//Code Review: COMPLETED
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

export function useOptInAppMeetingStore(): InAppMeetingStore | null {
    return useContext(InAppMeetingContext);
}
