import type { UserId } from "@/domain/common/types/user-id";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { useRef } from "react";
import { Outlet, useParams } from 'react-router';
import { AdminUserDetailsContext } from "./context";
import { AdminUserDetailsStore } from "./store";
import { UserDetailsHeader } from "./components/header";

export default function AdminUserDetailsLayout() {
    const { userId } = useParams<{ userId: string }>();
    const storeRef = useRef<AdminUserDetailsStore | null>(null);

    if (!storeRef.current && userId) {
        storeRef.current = new AdminUserDetailsStore({
            userId: Number(userId) as UserId
        });
    }

    return (
        <AdminUserDetailsContext.Provider value={storeRef.current!}>
            <AdminFixedMain>
                <UserDetailsHeader />
                <Outlet />
            </AdminFixedMain>
        </AdminUserDetailsContext.Provider>
    );
}