import { createContext, useContext } from "react";
import { ConsultationHoursStore } from "./store";

export const ConsultationHoursContext = createContext<ConsultationHoursStore | null>(null);

export const useConsultationHoursStore = () => {
    const store = useContext(ConsultationHoursContext);
    if (!store) {
        throw new Error("useConsultationHoursStore must be used within a ConsultationHoursContext.Provider");
    }
    return store;
};