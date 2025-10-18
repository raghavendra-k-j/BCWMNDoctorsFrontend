import { createContext, useContext } from "react";
import { EmailConfigStore } from "./store";

export const EmailConfigContext = createContext<EmailConfigStore | null>(null);

export const useEmailConfigStore = (): EmailConfigStore => {
  const store = useContext(EmailConfigContext);
  if (!store) {
    throw new Error("useEmailConfigStore must be used within an EmailConfigContext.Provider");
  }
  return store;
};