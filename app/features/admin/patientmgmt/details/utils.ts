import { buildRouteUrl } from "@/features/shared/utils/route-utils";
import { useParams } from "react-router";

/**
 * Returns the id from the URL path parameter
 * Code Review: COMPLETED
*/
export function usePatientIdFromPath(): string {
    const params = useParams<{ patientId: string }>();
    const patientId = params.patientId;
    if (!patientId) {
        throw new Error("patientId parameter is missing in route parameters.");
    }
    return patientId;
}

/**
 * Returns the route with the patient id
 * Example: /admin/patient/:patientId/profile -> /admin/patient/123456/profile 
 * Code Review: COMPLETED
*/
export function patientDetailsTabRoute(routeSegment: string, patientId: string): string {
    return buildRouteUrl(routeSegment, { pathParams: { patientId: patientId } });
}