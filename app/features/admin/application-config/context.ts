import { createContext, useContext } from "react";
import { AppConfigStore } from "./store";

export const AppConfigContext = createContext<AppConfigStore | null>(null);

export function useAppConfigStore() {
  const store = useContext(AppConfigContext);
  if (!store) throw new Error("useAppConfigStore must be used within AppConfigContext.Provider");
  return store;
}
