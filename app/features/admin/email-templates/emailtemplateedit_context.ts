import React from "react";
import { EmailTemplateEditStore } from "./emailtemplateedit_store";

export const EmailTemplateEditContext = React.createContext<EmailTemplateEditStore>(
  {} as EmailTemplateEditStore
);
