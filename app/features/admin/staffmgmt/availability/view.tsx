import { useRef } from "react";
import DoctorAvailabilityPage from "../../user-details/availability/page";
import { StaffAvailabilityContext } from "./context";
import { StaffAvailabilityStore } from "./store";
import { useStaffDetailsStore } from "../details/context";
import { UnderDevelopmentBanner } from "@/features/shared/components/banners/under-development-panel";

export default function StaffAvailabilityView() {
    const staffDetailsStore = useStaffDetailsStore();
    const storeRef = useRef<StaffAvailabilityStore | null>(null);
    const staffId = staffDetailsStore.staffId;

    if (!storeRef.current) {
        storeRef.current = new StaffAvailabilityStore();
    }

    return (
        <StaffAvailabilityContext.Provider value={storeRef.current}>
            <PageInner staffId={staffId} />
        </StaffAvailabilityContext.Provider>
    );
}

function PageInner({ staffId }: { staffId: string }) {
    return (
        <div>
            <UnderDevelopmentBanner />
            <DoctorAvailabilityPage staffId={staffId} />
        </div>
    );
}