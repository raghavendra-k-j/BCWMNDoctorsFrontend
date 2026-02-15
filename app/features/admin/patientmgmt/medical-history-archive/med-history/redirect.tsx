/**
 * Redirect to overview by default
 */
import { Navigate } from "react-router";

export default function MedHistoryRedirect() {
    return <Navigate to="past-history" replace />;
}
