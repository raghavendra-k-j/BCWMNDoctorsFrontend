import { createContext, useContext } from "react";
import { PostSessionStore } from "./post-session-store";

export const PostSessionContext = createContext<PostSessionStore | null>(null);

export const usePostSessionStore = () => {
    const context = useContext(PostSessionContext);
    if (!context) {
        throw new Error("usePostSessionStore must be used within a PostSessionProvider");
    }
    return context;
};
