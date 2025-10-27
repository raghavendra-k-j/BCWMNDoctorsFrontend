// features/admin/sms-templates/context.ts
import { createContext, useContext } from "react";
import { SmsTemplateStore } from "./smstemplatecreate_store";

export const SmsTemplateContext = createContext<SmsTemplateStore | null>(null);

export const useSmsTemplateContext = (): SmsTemplateStore => {
  const context = useContext(SmsTemplateContext);
  if (!context) throw new Error("useSmsTemplateContext must be used within SmsTemplateProvider");
  return context;
};
