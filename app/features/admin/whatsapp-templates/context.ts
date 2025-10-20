import { createContext, useContext } from "react";
import type { WhatsappMessageStore } from "./store";

export const WhatsappMessageContext = createContext<WhatsappMessageStore | null>(null);

export function useWhatsappMessageStore(): WhatsappMessageStore {
  const store = useContext(WhatsappMessageContext);
  if (!store) throw new Error("WhatsappMessageContext not found");
  return store;
}
