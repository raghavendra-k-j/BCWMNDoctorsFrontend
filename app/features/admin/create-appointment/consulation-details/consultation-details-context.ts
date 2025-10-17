import { createContext, useContext } from "react";
import { ConsultationDetailsStore } from "./consultation-details-store";

export const ConsultationDetailsContext = createContext<ConsultationDetailsStore | null>(null);

export const useConsultationDetailsStore = () => {
    const store = useContext(ConsultationDetailsContext);
    if (!store) {
        throw new Error("useConsultationDetailsStore must be used within a ConsultationDetailsContext.Provider");
    }
    return store;
};