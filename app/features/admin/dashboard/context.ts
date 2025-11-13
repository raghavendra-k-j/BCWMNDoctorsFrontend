import { createContext, useContext } from "react";
import { AdminDashboardLayout } from "./store";

export const AdminDashboardLayoutContext = createContext<AdminDashboardLayout | null>(null);

export function useAdminDashboardLayoutStore() {
    const context = useContext(AdminDashboardLayoutContext);
    if (!context) {
        throw new Error("useAdminDashboardLayoutStore must be used within an AdminDashboardProvider");
    }
    return context;
}