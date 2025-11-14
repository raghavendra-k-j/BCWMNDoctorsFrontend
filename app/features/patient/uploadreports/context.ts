import { createContext, useContext } from "react";
import { UploadFileStore } from "./store";

export const UploadFileContext = createContext<UploadFileStore | null>(null);

export const useUploadFileStore = () => {
    const store = useContext(UploadFileContext);
    if (!store) {
        throw new Error("useUploadFileStore must be used within UploadFileContext.Provider");
    }
    return store;
};
