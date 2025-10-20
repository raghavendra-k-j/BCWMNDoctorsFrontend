import React, { createContext, useContext, useMemo } from "react";
import EmailConfigStore from "./store";

const StoreContext = createContext<EmailConfigStore | null>(null);

export const EmailConfigProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const store = useMemo(() => new EmailConfigStore(), []);
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
};

export function useEmailConfigStore(): EmailConfigStore {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useEmailConfigStore must be used within EmailConfigProvider");
  return ctx;
}
