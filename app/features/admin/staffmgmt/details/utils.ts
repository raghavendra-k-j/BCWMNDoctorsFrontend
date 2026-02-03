import { buildRouteUrl } from "@/features/shared/utils/route-utils";
import { useParams } from "react-router";

//Code Review: COMPLETED
export function useStaffIdFromPath(): string {
    const params = useParams<{ staffId: string }>();
    const staffId = params.staffId;
    if (!staffId) {
        throw new Error("staffId parameter is missing in route parameters.");
    }
    return staffId;
}

//Code Review: COMPLETED
export function staffDetailsTabRoute(routeSegment: string, staffId: string): string {
    return buildRouteUrl(routeSegment, { pathParams: { staffId: staffId } });
}