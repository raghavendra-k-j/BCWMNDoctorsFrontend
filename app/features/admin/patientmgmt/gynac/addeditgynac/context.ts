
import { createContext, useContext } from "react";
import type { AncAddStore } from "./store";

export const AncAddContext = createContext<AncAddStore | null>(null);

export const useAncAddStore = () => {
  const store = useContext(AncAddContext);
  if (!store) {
    throw new Error("useAncAddStore must be used within AncAddContext.Provider");
  }
  return store;
};
