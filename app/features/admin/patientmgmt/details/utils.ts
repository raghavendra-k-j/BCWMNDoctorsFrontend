import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { useParams } from "react-router";

export function usePatientIdFromPath(): string {
    const params = useParams<{ patientId: string }>();
    const patientId = params.patientId;
    if (!patientId) {
        throw new Error("patientId parameter is missing in route parameters.");
    }
    return patientId;
}

export function patientDetailsTabRoute(routeSegment: string, patientId: string): string {
    return replaceRouteParams(routeSegment, { patientId: patientId });
}