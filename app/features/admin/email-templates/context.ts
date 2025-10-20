import { createContext, useContext } from "react";
import type { EmailTemplateStore } from "./store";

export const EmailTemplateContext = createContext<EmailTemplateStore | null>(null);

export function useEmailTemplateStore(): EmailTemplateStore {
  const store = useContext(EmailTemplateContext);
  if (!store) throw new Error("EmailTemplateContext not found");
  return store;
}
