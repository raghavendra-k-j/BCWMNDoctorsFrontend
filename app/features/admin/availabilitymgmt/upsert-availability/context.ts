import { createContext, useContext } from "react";
import { DoctorUpsertAvailabilityStore } from "./store";

export const DoctorUpsertAvailabilityContext = createContext<DoctorUpsertAvailabilityStore | null>(null);

export const useDoctorUpsertAvailabilityStore = () => {
  const store = useContext(DoctorUpsertAvailabilityContext);
  if (!store) {
    throw new Error("useDoctorUpsertAvailabilityStore must be used within a DoctorUpsertAvailabilityContext.Provider");
  }
  return store;
};