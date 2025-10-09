import { Navigate } from "react-router";
import { getPatientHomePath } from "../utils/nav-utils";

export default function RedirectPage() {
    return <Navigate to={getPatientHomePath()} replace />;
}