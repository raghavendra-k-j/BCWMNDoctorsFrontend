import React, { createContext, useContext } from "react";
import {
  Overview_Patient_Details_Store,
  overview_patient_Details_Store,
} from "./store";

const PatientDetailsContext = createContext<Overview_Patient_Details_Store | null>(null);

export function PatientDetailsProvider({ children }: { children: React.ReactNode }) {
  return (
    <PatientDetailsContext.Provider value={overview_patient_Details_Store}>
      {children}
    </PatientDetailsContext.Provider>
  );
}

export function usePatientDetailsStore() {
  const store = useContext(PatientDetailsContext);
  if (!store) {
    throw new Error("usePatientDetailsStore must be used within PatientDetailsProvider");
  }
  return store;
}
