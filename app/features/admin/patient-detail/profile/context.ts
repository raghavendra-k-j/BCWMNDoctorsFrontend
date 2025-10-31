import { createContext, useContext } from "react";
import { PatientProfileListStore } from "./store";

export const PatientProfileContext = createContext<PatientProfileListStore | null>(null);

export const usePatientProfileStore = () => {
  const store = useContext(PatientProfileContext);
  if (!store) {
    throw new Error("usePatientProfileStore must be used within a PatientProfileContext.Provider");
  }
  return store;
};
