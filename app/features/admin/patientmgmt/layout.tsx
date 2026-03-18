import { PageForbidden } from "@/features/common/shared/components/page-forbidden";
import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { canViewPatient } from "@/features/shared/permissions";
import { Outlet } from "react-router";

export default function PatientsLayout() {
    const sessionStore = useSessionStore();
    // View Permission Check
    if (!canViewPatient(sessionStore.adminUser.sessionRole)) {
        return (
            <AdminMain centered scrollable>
                <PageForbidden />
            </AdminMain>
        );
    }
    return (<Outlet />);
}