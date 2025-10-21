import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { useRef } from "react";
import { Outlet } from 'react-router';
import { AdminUserDetailsContext } from "./context";
import { AdminUserDetailsStore } from "./store";
import { UserDetailsHeader } from "./components/header";

export default function AdminUserDetailsLayout() {
    const storeRef = useRef<AdminUserDetailsStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new AdminUserDetailsStore();
    }

    return (
        <AdminUserDetailsContext.Provider value={storeRef.current}>
            <AdminFixedMain>
                <UserDetailsHeader />
                <Outlet />
            </AdminFixedMain>
        </AdminUserDetailsContext.Provider>
    );
}