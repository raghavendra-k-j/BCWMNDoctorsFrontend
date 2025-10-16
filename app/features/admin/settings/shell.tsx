import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { useRef } from "react";
import { Outlet } from 'react-router';
import { Header } from "./components/header";
import { AdminSettingsContext } from "./context";
import { AdminSettingsStore } from "./store";

export default function AdminSettingsShell() {
    const storeRef = useRef<AdminSettingsStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AdminSettingsStore();
    }
    return (
        <AdminSettingsContext.Provider value={storeRef.current}>
            <AdminFixedMain>
                <Header />
                <Outlet />
            </AdminFixedMain>
        </AdminSettingsContext.Provider>
    );
}