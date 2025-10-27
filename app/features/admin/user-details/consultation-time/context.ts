import { createContext, useContext } from "react";
import { ConsultationTimeStore } from "./store";

export const ConsultationTimeContext = createContext<ConsultationTimeStore | null>(null);

export const useConsultationTimeStore = () => {
    const store = useContext(ConsultationTimeContext);
    if (!store) {
        throw new Error("useConsultationTimeStore must be used within a ConsultationTimeContext.Provider");
    }
    return store;
};