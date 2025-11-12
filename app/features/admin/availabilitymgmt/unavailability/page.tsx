import { useRef } from "react";
import { DoctorUnavailabilityContext } from "./context";
import { DoctorUnavailabilityStore } from "./store";

export default function DoctorUnavailabilityView() {
    const storeRef = useRef<DoctorUnavailabilityStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new DoctorUnavailabilityStore();
    }

    return (
        <DoctorUnavailabilityContext.Provider value={storeRef.current}>
            <PageInner />
        </DoctorUnavailabilityContext.Provider>
    );
}

function PageInner() {
    return (
        <div>
            Doctor Unavailability View
        </div>
    );
}