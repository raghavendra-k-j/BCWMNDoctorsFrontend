import { Outlet } from "react-router";
import { PatientLayout } from "./layout/patient-layout";

export default function PatientShell() {
    return (
        <PatientLayout>
            
            <Outlet />
        </PatientLayout>
    );
}