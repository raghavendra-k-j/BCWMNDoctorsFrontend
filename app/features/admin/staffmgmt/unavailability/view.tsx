import type { StaffId } from "@/domain/common/types/staff-id";
import { useRef } from "react";
import DoctorUnavailabilityPage from "../../user-details/unavailability/page";
import { StaffUnavailabilityContext } from "./context";
import { StaffUnavailabilityStore } from "./store";

export default function StaffUnavailabilityView() {
    const storeRef = useRef<StaffUnavailabilityStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new StaffUnavailabilityStore();
    }

    return (
        <StaffUnavailabilityContext.Provider value={storeRef.current}>
            <PageInner />
        </StaffUnavailabilityContext.Provider>
    );
}

function PageInner() {
    return (
        <DoctorUnavailabilityPage userId={1 as StaffId} />
    );
}