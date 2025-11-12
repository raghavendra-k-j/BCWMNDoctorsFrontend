import { createContext, useContext } from "react";
import { DoctorUpsertUnavailabilityStore } from "./store";

export const DoctorUpsertUnavailabilityContext = createContext<DoctorUpsertUnavailabilityStore | null>(null);

export const useDoctorUpsertUnavailabilityStore = () => {
  const store = useContext(DoctorUpsertUnavailabilityContext);
  if (!store) {
    throw new Error("useDoctorUpsertUnavailabilityStore must be used within a DoctorUpsertUnavailabilityContext.Provider");
  }
  return store;
};