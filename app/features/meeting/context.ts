import { createContext, useContext } from "react";
import { MeetingStore } from "./store";

export const MeetingContext = createContext<MeetingStore | null>(null);
export const useMeetingStore = () => {
    const store = useContext(MeetingContext);
    if (!store) {
        throw new Error("useMeetingStore must be used within a MeetingContext.Provider");
    }
    return store;
};
export const useOptMeetingStore = () => useContext(MeetingContext);