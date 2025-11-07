import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { route } from "@react-router/dev/routes";
import { useParams } from "react-router";

export function useStaffIdFromPath(): number {
    const params = useParams<{ staffId: string }>();
    const staffId = params.staffId;
    if (!staffId) {
        throw new Error("Staff ID is required but not found in route parameters.");
    }
    const staffIdNum = Number(staffId);
    if (isNaN(staffIdNum)) {
        throw new Error("Staff ID in route parameters is not a valid number.");
    }
    return staffIdNum;
}


export function staffDetailsTabRoute(routeSegment: string, staffId: number): string {
    return replaceRouteParams(routeSegment, { staffId: staffId.toString() });
}