import { useRef } from "react";
import { AppointmentPaymentsContext } from "./context";
import { AppointmentPaymentsStore } from "./store";

export default function AppointmentPaymentsView() {
    const storeRef = useRef<AppointmentPaymentsStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new AppointmentPaymentsStore();
    }

    return (
        <AppointmentPaymentsContext.Provider value={storeRef.current}>
            <AppointmentPaymentsViewInner />
        </AppointmentPaymentsContext.Provider>
    );
}

function AppointmentPaymentsViewInner() {
    return (
        <div>
            {/* TODO: Implement AppointmentPaymentsViewInner component */}
        </div>
    );
}