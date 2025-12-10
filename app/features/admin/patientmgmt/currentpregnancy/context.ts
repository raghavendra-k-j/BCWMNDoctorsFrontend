import { createContext, useContext } from "react";
import { CurrentPregnancyStore } from "./store";

export const CurrentPregnancyContext = createContext<CurrentPregnancyStore | null>(null);

export const useCurrentPregnancyStore = () => {
  const store = useContext(CurrentPregnancyContext);
  if (!store) {
    throw new Error("useCurrentPregnancyStore must be used within CurrentPregnancyContext.Provider");
  }
  return store;
};