import { createContext, useContext } from "react";
import type { EmailTemplateCreateStore } from "./emailtemplatecreate_store";

export const EmailTemplateCreateContext = createContext<EmailTemplateCreateStore | null>(null);

export function useEmailTemplateCreateContext(): EmailTemplateCreateStore {
  const context = useContext(EmailTemplateCreateContext);
  if (!context) {
    throw new Error("useEmailTemplateCreateContext must be used within EmailTemplateCreateContext.Provider");
  }
  return context;
}
