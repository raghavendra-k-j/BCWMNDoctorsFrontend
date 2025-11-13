import type { StaffId } from "@/domain/common/types/staff-id";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { useParams } from "react-router";

export function useStaffIdFromPath(): StaffId {
    const params = useParams<{ staffId: string }>();
    const staffId = params.staffId;
    if (!staffId) {
        throw new Error("Staff ID is required but not found in route parameters.");
    }
    const staffIdNum = BigInt(staffId);
    if (isNaN(Number(staffIdNum))) {
        throw new Error("Invalid Staff ID in route parameters.");
    }
    return staffIdNum as StaffId;
}


export function staffDetailsTabRoute(routeSegment: string, staffId: StaffId): string {
    return replaceRouteParams(routeSegment, { staffId: staffId.toString() });
}