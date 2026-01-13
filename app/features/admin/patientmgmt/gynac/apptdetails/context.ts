import { createContext, useContext } from "react";
import type { AppointmentDetailsStore } from "./store";

export const AppointmentDetailsContext = createContext<AppointmentDetailsStore | null>(null);

export function useAppointmentDetailsStore() {
    const context = useContext(AppointmentDetailsContext);
    if (!context) {
        throw new Error("useAppointmentDetailsStore must be used within an AppointmentDetailsProvider");
    }
    return context;
}
