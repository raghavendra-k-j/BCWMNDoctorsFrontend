import { useRef } from "react";
import { StaffAvailabilityContext } from "./context";
import { StaffAvailabilityStore } from "./store";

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
        <div>
            Staff Availability Content
        </div>
    );
}