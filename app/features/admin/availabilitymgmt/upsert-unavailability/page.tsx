import { useRef } from "react";
import { DoctorUpsertUnavailabilityContext } from "./context";
import { DoctorUpsertUnavailabilityStore } from "./store";

export default function DoctorUpsertUnavailabilityView() {
    const storeRef = useRef<DoctorUpsertUnavailabilityStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new DoctorUpsertUnavailabilityStore();
    }

    return (
        <DoctorUpsertUnavailabilityContext.Provider value={storeRef.current}>
            <PageInner />
        </DoctorUpsertUnavailabilityContext.Provider>
    );
}

function PageInner() {
    return (
        <div>
            Doctor Upsert Unavailability View
        </div>
    );
}