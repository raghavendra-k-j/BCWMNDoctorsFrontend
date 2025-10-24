// features/admin/sms-templates/smstemplateedit_context.ts
import { createContext, useContext } from "react";
import type { SmsTemplateEditStore } from "./smstemplate_edit_store";

export const SmsTemplateEditContext = createContext<SmsTemplateEditStore | null>(null);

export function useSmsTemplateEditContext(): SmsTemplateEditStore {
  const context = useContext(SmsTemplateEditContext);
  if (!context) {
    throw new Error("useSmsTemplateEditContext must be used within SmsTemplateEditContext.Provider");
  }
  return context;
}
