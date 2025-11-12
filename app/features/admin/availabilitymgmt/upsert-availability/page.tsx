import { useRef } from "react";
import { DoctorUpsertAvailabilityContext } from "./context";
import { DoctorUpsertAvailabilityStore } from "./store";

export default function DoctorUpsertAvailabilityView() {
    const storeRef = useRef<DoctorUpsertAvailabilityStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new DoctorUpsertAvailabilityStore();
    }

    return (
        <DoctorUpsertAvailabilityContext.Provider value={storeRef.current}>
            <PageInner />
        </DoctorUpsertAvailabilityContext.Provider>
    );
}

function PageInner() {
    return (
        <div>
            Doctor Upsert Availability View
        </div>
    );
}