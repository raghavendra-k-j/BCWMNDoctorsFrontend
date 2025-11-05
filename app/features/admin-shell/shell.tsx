/* 
A wrapper for the admin portal
*/


import { facilityConfig } from "@/core/config/facility-config";
import { Navigate } from "react-router";
import { useSessionStore } from "../session/context";
import { adminLoginRoute } from "../shared/routes/admin-auth-routes";
import { AdminLayout } from "./layout/layout";

export const clientLoader = async () => {
    return null;
};

export default function AdminShell() {
    const session = useSessionStore();
    if (!session.isAdminLoggedIn) {
        return (<Navigate
            to={adminLoginRoute}
            replace={true}
        />);
    }
    return <>
        <title>{`${facilityConfig.brandName} | Admin Portal`}</title>
        <AdminLayout />
    </>;
}