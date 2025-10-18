import { createContext, useContext } from "react";
import { ChangePasswordStore } from "./store";

export const ChangePasswordContext = createContext<ChangePasswordStore | null>(null);

export const useChangePasswordStore = () => {
  const context = useContext(ChangePasswordContext);
  if (!context) {
    throw new Error("useChangePasswordStore must be used within a ChangePasswordContext.Provider");
  }
  return context;
};
