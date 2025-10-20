// reset-password/context.ts
import { createContext, useContext } from "react";
import { ResetPasswordStore } from "./store";

export const ResetPasswordContext = createContext<ResetPasswordStore | null>(null);

export const useResetPasswordStore = () => {
  const context = useContext(ResetPasswordContext);
  if (!context) {
    throw new Error("useResetPasswordStore must be used within a ResetPasswordContext.Provider");
  }
  return context;
};
