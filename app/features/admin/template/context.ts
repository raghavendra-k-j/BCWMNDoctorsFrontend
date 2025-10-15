import { createContext, useContext } from "react";
import { TemplateStore } from "./store";

export const TemplateContext = createContext<TemplateStore | null>(null);

export const useTemplateStore = () => {
    const store = useContext(TemplateContext);
    if (!store) {
        throw new Error("useTemplateStore must be used within a TemplateContext.Provider");
    }
    return store;
};