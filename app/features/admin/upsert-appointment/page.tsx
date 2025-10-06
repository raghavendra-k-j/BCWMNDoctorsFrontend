import React from "react";
import { UpsertAppointmentContext } from "./context";
import { UpsertAppointmentStore } from "./store";

export default function UpsertAppointmentPage() {
    const storeRef = React.useRef<UpsertAppointmentStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new UpsertAppointmentStore();
    }

    return (
        <UpsertAppointmentContext.Provider value={storeRef.current}>
            <div>Upsert Appointment Page</div>
        </UpsertAppointmentContext.Provider>
    );
}