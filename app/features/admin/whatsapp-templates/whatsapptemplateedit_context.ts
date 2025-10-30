import { createContext, useContext } from "react";
import type { WhatsappTemplateEditStore } from "./whatsapptemplateedit_store";

export const WhatsappTemplateEditContext = createContext<WhatsappTemplateEditStore | null>(null);

export function useWhatsappTemplateEditContext(): WhatsappTemplateEditStore {
  const context = useContext(WhatsappTemplateEditContext);
  if (!context) {
    throw new Error("useWhatsappTemplateEditContext must be used within WhatsappTemplateEditContext.Provider");
  }
  return context;
}
