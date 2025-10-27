import { createContext, useContext } from "react";
import { CreateAppointmentStore } from "./store";

export const CreateAppointmentContext = createContext<CreateAppointmentStore | null>(null);

export const useCreateAppointmentStore = () => {
    const store = useContext(CreateAppointmentContext);
    if (!store) {
        throw new Error("useCreateAppointmentStore must be used within a CreateAppointmentContext.Provider");
    }
    return store;
};