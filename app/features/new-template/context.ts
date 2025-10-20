import { createContext, useContext } from "react";
import { AdminInsertEmailTemplateStore } from "./store";

export const AdminInsertEmailTemplateContext = createContext<AdminInsertEmailTemplateStore>(
    {} as AdminInsertEmailTemplateStore
);

export function useAdminInsertEmailTemplateStore() {
    return useContext(AdminInsertEmailTemplateContext);
}
