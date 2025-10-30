import React, { createContext, useContext, useRef } from "react";
import { PatientProfileListStore } from "./store";
import { Observer } from "mobx-react-lite";
import { useNavigate } from "react-router";

export const PatientProfileContext = createContext<PatientProfileListStore | null>(null);

interface PatientProfileProviderProps {
  children: React.ReactNode;
}

export function PatientProfileProvider({ children }: PatientProfileProviderProps) {
  const navigate = useNavigate();
  const storeRef = useRef<PatientProfileListStore | null>(null);

  if (!storeRef.current) {
    storeRef.current = new PatientProfileListStore({ navigate });
  }

  return (
    <PatientProfileContext.Provider value={storeRef.current}>
      <Observer>{() => <>{children}</>}</Observer>
    </PatientProfileContext.Provider>
  );
}

export function usePatientProfileStore() {
  const store = useContext(PatientProfileContext);
  if (!store) {
    throw new Error("usePatientProfileStore must be used within PatientProfileProvider");
  }
  return store;
}
