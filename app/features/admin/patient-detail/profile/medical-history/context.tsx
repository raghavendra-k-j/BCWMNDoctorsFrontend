// src/features/medical-history/context.tsx
import React, { createContext, useContext } from "react";
import { medicalHistoryStore, MedicalHistoryStore } from "./store";

const MedicalHistoryContext = createContext<MedicalHistoryStore | null>(null);

interface MedicalHistoryProviderProps {
  children: React.ReactNode;
}

export function MedicalHistoryProvider({ children }: MedicalHistoryProviderProps) {
  return (
    <MedicalHistoryContext.Provider value={medicalHistoryStore}>
      {children}
    </MedicalHistoryContext.Provider>
  );
}

export function useMedicalHistoryStore() {
  const store = useContext(MedicalHistoryContext);
  if (!store) {
    throw new Error("useMedicalHistoryStore must be used within MedicalHistoryProvider");
  }
  return store;
}

