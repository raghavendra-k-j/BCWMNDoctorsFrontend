/* 
A wrapper for the admin portal
*/


import { Navigate } from "react-router";
import { useSessionStore } from "../session/context";
import { adminLoginRoute } from "../shared/routes/admin-auth-routes";
import { AdminLayout } from "./layout/layout";
import { appEnv } from "@/core/config/app-env";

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
        <title>{`${appEnv.brandName} | Admin Portal`}</title>
        <AdminLayout />
    </>;
}