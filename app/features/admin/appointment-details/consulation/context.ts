import { createContext, useContext } from "react";
import { ConsultationStore } from "./store";

export const ConsultationContext = createContext<ConsultationStore | null>(null);

export const useConsultationStore = () => {
    const store = useContext(ConsultationContext);
    if (!store) {
        throw new Error("useConsultationStore must be used within a ConsultationContext.Provider");
    }
    return store;
};