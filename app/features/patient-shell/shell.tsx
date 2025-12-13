import { getPatientLoginPath } from "@/features/shared/utils/auth-nav-util";
import { Navigate } from "react-router";
import { useSessionStore } from "../session/context";
import { PatientLayout } from "./layout/patient-layout";
import { AdminLayout } from "./layout/layout";

export const clientLoader = async () => {
    return null;
};

export default function PatientShell() {
    const session = useSessionStore();
    if (!session.isPatientLoggedIn) {
        return (<Navigate
            to={getPatientLoginPath()}
            replace={true}
        />);
    }
    return <>
        <title>Patient Portal</title>
        <AdminLayout />
    </>;
}