import { Navigate } from "react-router";

/**
 * Redirect component for medical history 3 index
 * Pure function component that redirects to past-history by default
 */
export default function MedicalHistory3Redirect() {
    // Extract patientId from the current URL path
    const patientId = window.location.pathname.split("/patients/")[1]?.split("/")[0] || "";

    return <Navigate to={`/admin/patients/${patientId}/medical-history-3/past-history`} replace />;
}
