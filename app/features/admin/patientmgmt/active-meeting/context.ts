
import { createContext, useContext } from "react";
import { ActiveMeetingStore } from "./store";

const ActiveMeetingContext = createContext<ActiveMeetingStore | null>(null);

export const ActiveMeetingProvider = ActiveMeetingContext.Provider;

export function useActiveMeetingStore() {
    const context = useContext(ActiveMeetingContext);
    if (!context) {
        throw new Error("useActiveMeetingStore must be used within an ActiveMeetingProvider");
    }
    return context;
}
