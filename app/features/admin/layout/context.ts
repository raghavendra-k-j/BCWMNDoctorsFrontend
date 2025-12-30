/**
 * Admin Layout Context
 * Provides access to AdminLayoutStore throughout the admin layout tree
 */

import { createContext, useContext } from "react";
import type { AdminLayoutStore } from "./store";

export const AdminLayoutContext = createContext<AdminLayoutStore | null>(null);

export function useAdminLayoutStore() {
    const store = useContext(AdminLayoutContext);
    if (!store) {
        throw new Error("useAdminLayoutStore must be used within AdminLayoutContext");
    }
    return store;
}