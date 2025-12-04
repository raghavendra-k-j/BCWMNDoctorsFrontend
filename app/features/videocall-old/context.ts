import { createContext, useContext } from "react";
import { VideoCallStore } from "./store";

export const VideoCallContext = createContext<VideoCallStore | null>(null);

export const useVideoCallStore = () => {
    const store = useContext(VideoCallContext);
    if (!store) {
        throw new Error("useVideoCallStore must be used within a VideoCallContext.Provider");
    }
    return store;
};
