import { useRef } from "react";
import DoctorAvailabilityPage from "../../user-details/availability/page";
import { StaffAvailabilityContext } from "./context";
import { StaffAvailabilityStore } from "./store";
import { useStaffDetailsStore } from "../details/context";
import { UnderDevelopmentBanner } from "@/features/shared/components/banners/under-development-panel";

export default function StaffAvailabilityView() {
    const staffDetailsStore = useStaffDetailsStore();
    const storeRef = useRef<StaffAvailabilityStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new StaffAvailabilityStore();
    }

    return (
        <StaffAvailabilityContext.Provider value={storeRef.current}>
            <PageInner />
        </StaffAvailabilityContext.Provider>
    );
}

function PageInner() {
    return (
        <div>
            <UnderDevelopmentBanner />
            <DoctorAvailabilityPage userId={1} />
        </div>
    );
}