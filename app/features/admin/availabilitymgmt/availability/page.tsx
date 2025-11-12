import { useRef } from "react";
import { DoctorAvailabilityContext } from "./context";
import { DoctorAvailabilityStore } from "./store";

export default function DoctorAvailabilityView() {
    const storeRef = useRef<DoctorAvailabilityStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new DoctorAvailabilityStore();
    }

    return (
        <DoctorAvailabilityContext.Provider value={storeRef.current}>
            <PageInner />
        </DoctorAvailabilityContext.Provider>
    );
}

function PageInner() {
    return (
        <div>
            Doctor Availability View
        </div>
    );
}