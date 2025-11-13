// src/features/medical-history/context.tsx
import React, { createContext, useContext } from "react";
import { MedicalHistoryStore } from "./store";

export const MedicalHistoryContext = createContext<MedicalHistoryStore | null>(null);

export function useMedicalHistoryStore() {
  const store = useContext(MedicalHistoryContext);
  if (!store) {
    throw new Error("useMedicalHistoryStore must be used within MedicalHistoryProvider");
  }
  return store;
}

