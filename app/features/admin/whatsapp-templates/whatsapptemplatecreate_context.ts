import { createContext, useContext } from "react";
import { WhatsappTemplateCreateStore } from "./whatsapptemplatecreate_store";

export const WhatsappTemplateCreateContext = createContext<WhatsappTemplateCreateStore | null>(null);

export const useWhatsappTemplateCreateContext = (): WhatsappTemplateCreateStore => {
  const context = useContext(WhatsappTemplateCreateContext);
  if (!context)
    throw new Error("useWhatsappTemplateCreateContext must be used within WhatsappTemplateCreateContext.Provider");
  return context;
};
