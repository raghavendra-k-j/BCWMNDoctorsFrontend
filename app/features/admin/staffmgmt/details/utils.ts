import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { useParams } from "react-router";

export function useStaffIdFromPath(): string {
    const params = useParams<{ staffId: string }>();
    const staffId = params.staffId;
    if (!staffId) {
        throw new Error("staffId parameter is missing in route parameters.");
    }
    return staffId;
}

export function staffDetailsTabRoute(routeSegment: string, staffId: string): string {
    return replaceRouteParams(routeSegment, { staffId: staffId });
}