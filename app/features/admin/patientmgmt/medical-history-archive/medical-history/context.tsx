import { createContext, useContext } from "react";
import { MedicalHistoryStore } from "./store";

export const MedicalHistoryContext = createContext<MedicalHistoryStore | null>(null);

export const useMedicalHistoryStore = () => {
  const store = useContext(MedicalHistoryContext);
  if (!store) {
    throw new Error("useMedicalHistoryStore must be used within a MedicalHistoryContext.Provider");
  }
  return store;
};