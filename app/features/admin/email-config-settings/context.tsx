import React, { createContext, useContext } from "react";
import type { EmailConfigurationStore } from "./store";

export const EmailConfigurationContext = createContext<EmailConfigurationStore | null>(null);

export const useEmailConfigurationStore = (): EmailConfigurationStore => {
  const store = useContext(EmailConfigurationContext);
  if (!store) {
    throw new Error("useEmailConfigurationStore must be used within EmailConfigurationContext.Provider");
  }
  return store;
};
