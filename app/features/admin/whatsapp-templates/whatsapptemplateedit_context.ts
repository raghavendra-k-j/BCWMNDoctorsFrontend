// features/admin/whatsapp-templates/whatsappedit_context.ts
import { createContext, useContext } from "react";
import type { WhatsappEditStore } from "./whatsapptemplateedit_store";

export const WhatsappEditContext = createContext<WhatsappEditStore | null>(null);

export function useWhatsappEditContext(): WhatsappEditStore {
  const context = useContext(WhatsappEditContext);
  if (!context) {
    throw new Error("useWhatsappEditContext must be used within WhatsappEditContext.Provider");
  }
  return context;
}
