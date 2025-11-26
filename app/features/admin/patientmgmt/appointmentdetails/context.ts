import { createContext, useContext } from "react";
import type { ConsultationFormStore } from "./store";

export const ConsultationFormContext = createContext<ConsultationFormStore | null>(null);

export const useConsultationFormStore = () => {
  const store = useContext(ConsultationFormContext);
  if (!store) {
    throw new Error("useConsultationFormStore must be used within a ConsultationFormContext.Provider");
  }
  return store;
};