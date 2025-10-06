import { getAdminLoginPath } from "@/ui/utils/auth-nav-util";
import { useEffect } from "react";
import { Navigate, Outlet } from "react-router";
import { useSessionStore } from "../session/context";
import { AdminLayout } from "./layout/admin-layout";

export const clientLoader = async () => {
    return null;
};

export default function AdminShell() {
    const session = useSessionStore();
    if (!session.isAdminLoggedIn) {
        return (<Navigate to={getAdminLoginPath()} replace={true} />);
    }
    return (
        <AdminLayout>
            <Outlet />
        </AdminLayout>
    );
}