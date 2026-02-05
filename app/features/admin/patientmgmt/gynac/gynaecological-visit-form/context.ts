import { createContext, useContext } from "react";
import type { GynacAddStore } from "./stores/gynac-add-store";

export const GynacAddContext = createContext<GynacAddStore | null>(null);

export const usegyaneStore = () => {
  const store = useContext(GynacAddContext);
  if (!store) {
    throw new Error(
      "useAncAddStore must be used within AncAddContext.Provider"
    );
  }
  return store;
};
