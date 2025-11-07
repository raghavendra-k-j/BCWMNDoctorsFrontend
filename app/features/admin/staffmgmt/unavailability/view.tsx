import { useRef } from "react";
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
        <div>
            Staff Unavailability Content
        </div>
    );
}