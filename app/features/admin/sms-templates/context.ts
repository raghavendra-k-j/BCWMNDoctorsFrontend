import { createContext, useContext } from "react";
import type { SmsTemplateStore } from "./store";

export const SmsTemplateContext = createContext<SmsTemplateStore | null>(null);

export function useSmsTemplateStore(): SmsTemplateStore {
  const store = useContext(SmsTemplateContext);
  if (!store) throw new Error("SmsTemplateContext not found");
  return store;
}
