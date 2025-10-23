// features/admin/email-templates/emailtemplateedit_context.ts
import { createContext, useContext } from "react";
import type { EmailTemplateEditStore } from "./emailtemplateedit_store";

export const EmailTemplateEditContext = createContext<EmailTemplateEditStore | null>(null);

export function useEmailTemplateEditContext(): EmailTemplateEditStore {
  const context = useContext(EmailTemplateEditContext);
  if (!context) {
    throw new Error(
      "useEmailTemplateEditContext must be used within EmailTemplateEditContext.Provider"
    );
  }
  return context;
}
