import { getAdminLoginPath } from "@/features/shared/utils/auth-nav-util";
import { Navigate } from "react-router";
import { useSessionStore } from "../session/context";
import { AdminLayout } from "./layout/layout";

export const clientLoader = async () => {
    return null;
};

export default function AdminShell() {
    const session = useSessionStore();
    if (!session.isAdminLoggedIn) {
        return (<Navigate
            to={getAdminLoginPath()}
            replace={true}
        />);
    }
    return <>
        <title>Admin Portal</title>
        <AdminLayout />
    </>;
}