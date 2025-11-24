import type { StaffId } from "@/domain/common/types/staff-id";
import { useRef } from "react";
import DoctorUnavailabilityPage from "../../user-details/unavailability/page";
import { StaffUnavailabilityContext } from "./context";
import { StaffUnavailabilityStore } from "./store";
import { UnderDevelopmentBanner } from "@/features/shared/components/banners/under-development-panel";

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
        <div>
            <UnderDevelopmentBanner />
            <DoctorUnavailabilityPage userId={1 as StaffId} />
        </div>
    );
}