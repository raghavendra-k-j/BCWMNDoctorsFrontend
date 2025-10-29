import { createContext, useContext } from "react";
import type { WhatsappTemplateStore } from "./store";

export const WhatsappTemplateContext = createContext<WhatsappTemplateStore | null>(null);

export function useWhatsappTemplateStore(): WhatsappTemplateStore {
  const store = useContext(WhatsappTemplateContext);
  if (!store) throw new Error("WhatsappTemplateContext not found");
  return store;
}
