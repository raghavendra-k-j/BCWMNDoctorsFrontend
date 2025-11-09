import { useRef } from "react";
import { StaffAvailabilityContext } from "./context";
import { StaffAvailabilityStore } from "./store";
import { Center } from "@/ui/components/center";
import DoctorAvailabilityPage from "../../doctor-availability/page";

export default function StaffAvailabilityView() {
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
        <DoctorAvailabilityPage />
    );
}