import { Navigate, Outlet } from "react-router";
import { PatientLayoutAppbar } from "./patient-layout-appbar";
import { useSessionStore } from "@/features/session/context";
import { getPatientLoginPath } from "@/features/patient/utils/nav-utils";

export function PatientLayout() {
    const sessionStore = useSessionStore();
    if (!sessionStore.isLoggedIn) {
        return (<Navigate to={getPatientLoginPath()} replace />);
    }
    return (<div>
        <PatientLayoutAppbar />
        <Outlet />
    </div>);
}