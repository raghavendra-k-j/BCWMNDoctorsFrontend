
import { createContext, useContext } from "react";
import { ObstetricHistoryStore } from "./pregnancyoutcome/store";

export const ObstetricHistoryContext = createContext<ObstetricHistoryStore | null>(null);

export const useObstetricHistoryStore = () => {
  const context = useContext(ObstetricHistoryContext);
  if (!context) {
    throw new Error(
      "useObstetricHistoryStore must be used within an ObstetricHistoryContext.Provider"
    );
  }
  return context;
};