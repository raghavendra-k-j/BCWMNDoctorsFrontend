// features/admin/whatsapp-templates/whatsappcreate_context.ts
import { createContext, useContext } from "react";
import type { WhatsappCreateStore } from "./whatsapptemplatecreate_store";

export const WhatsappCreateContext = createContext<WhatsappCreateStore | null>(null);

export function useWhatsappCreateContext(): WhatsappCreateStore {
  const context = useContext(WhatsappCreateContext);
  if (!context) {
    throw new Error("useWhatsappCreateContext must be used within WhatsappCreateContext.Provider");
  }
  return context;
}
