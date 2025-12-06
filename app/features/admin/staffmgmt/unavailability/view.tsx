import type { StaffId } from "@/domain/common/types/staff-id";
import { useRef } from "react";
import DoctorUnavailabilityPage from "../../user-details/unavailability/page";
import { StaffUnavailabilityContext } from "./context";
import { StaffUnavailabilityStore } from "./store";
import { useStaffDetailsStore } from "../details/context";
import { UnderDevelopmentBanner } from "@/features/shared/components/banners/under-development-panel";

export default function StaffUnavailabilityView() {
    const storeRef = useRef<StaffUnavailabilityStore | null>(null);
    const staffDetailsStore = useStaffDetailsStore();
    const staffId = staffDetailsStore.staffId;
    if (!storeRef.current) {
        storeRef.current = new StaffUnavailabilityStore();
    }

    return (
        <StaffUnavailabilityContext.Provider value={storeRef.current}>
            <PageInner staffId={staffId}/>
        </StaffUnavailabilityContext.Provider>
    );
}

function PageInner({ staffId }: { staffId: string }) {
    return (
        <div>
            <UnderDevelopmentBanner />
            <DoctorUnavailabilityPage staffId={staffId} />
        </div>
    );
}