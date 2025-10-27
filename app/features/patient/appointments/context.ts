import { createContext, useContext } from "react";
import { AppointmentStore } from "./store";

export const AppointmentContext = createContext<AppointmentStore | null>(null);

export const useAppointmentStore = (): AppointmentStore => {
  const store = useContext(AppointmentContext);
  if (!store) throw new Error("AppointmentContext not found");
  return store;
};
