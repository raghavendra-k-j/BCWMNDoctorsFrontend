import { useRef } from "react";
import { AdminDashboardLayoutContext } from "./context";
import { AdminDashboardLayout } from "./store";
import { useSessionStore } from "@/features/session/context";
import TempAdminDashboard from "./temp-admin-page";
import TempDoctorDashboard from "./temp-doctor-dashboard";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";

export default function AdminDashboardPage() {
    const storeRef = useRef<AdminDashboardLayout | null>(null);
    if (storeRef.current === null) {
        storeRef.current = new AdminDashboardLayout();
    }
    const store = storeRef.current;
    return (<AdminDashboardLayoutContext.Provider value={store}>
        <AdminScrollableContainer>
            <PageInner />
        </AdminScrollableContainer>
    </AdminDashboardLayoutContext.Provider>);
}


function PageInner() {
    const session = useSessionStore();
    const adminStaff = session.adminUser;
    const roleType = adminStaff.sessionRole.type;
    if (roleType.isAdmin) {
        return (<TempAdminDashboard />);
    }
    else if (roleType.isDoctor) {
        return (<TempDoctorDashboard />);
    }
    return (<TodoFrontdesk />);
}


function TodoFrontdesk() {
    return (<div>TODO: Frontdesk Dashboard</div>);
}