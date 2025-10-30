import React, { createContext, useContext } from "react";
import { OverviewPatientDetailsStore, overviewPatientDetailsStore } from "./store";

const PatientDetailsContext = createContext<OverviewPatientDetailsStore | null>(null);

export function PatientDetailsProvider({ children }: { children: React.ReactNode }) {
  return (
    <PatientDetailsContext.Provider value={overviewPatientDetailsStore}>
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
