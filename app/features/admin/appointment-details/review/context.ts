import { createContext, useContext } from "react";
import { ReviewStore } from "./store";

export const ReviewContext = createContext<ReviewStore | null>(null);

export const useReviewStore = () => {
    const store = useContext(ReviewContext);
    if (!store) {
        throw new Error("useReviewStore must be used within a ReviewContext.Provider");
    }
    return store;
};