import ReactPkg from "react";
import { type ForgotPasswordStore, useForgotPasswordStore } from "./store";

const { createContext, useContext } = ReactPkg;
type ReactNode = ReactPkg.ReactNode;

const ForgotPasswordContext = createContext<ForgotPasswordStore | null>(null);

interface ForgotPasswordProviderProps {
  children: ReactNode;
}

export function ForgotPasswordProvider({ children }: ForgotPasswordProviderProps) {
  const store = useForgotPasswordStore();
  return ReactPkg.createElement(ForgotPasswordContext.Provider, { value: store }, children);
}

export function useForgotPassword(): ForgotPasswordStore {
  const context = useContext(ForgotPasswordContext);
  if (!context) {
    throw new Error("useForgotPassword must be used within a ForgotPasswordProvider");
  }
  return context;
}
