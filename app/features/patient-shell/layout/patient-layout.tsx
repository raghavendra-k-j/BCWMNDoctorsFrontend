import { Outlet } from "react-router";
import { PatientLayoutAppbar } from "./patient-layout-appbar";


export function PatientLayout({ children }: { children: React.ReactNode }) {
    return (<div>
        <PatientLayoutAppbar />
        <Outlet />
    </div>);
}