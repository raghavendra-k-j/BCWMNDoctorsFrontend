import { useRef } from "react";
import { AppointmentNotificationsContext } from "./context";
import { AppointmentNotificationsStore } from "./store";

export default function AppointmentNotificationsView() {
    const storeRef = useRef<AppointmentNotificationsStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new AppointmentNotificationsStore();
    }

    return (
        <AppointmentNotificationsContext.Provider value={storeRef.current}>
            <AppointmentNotificationsViewInner />
        </AppointmentNotificationsContext.Provider>
    );
}

function AppointmentNotificationsViewInner() {
    return (
        <div>
            {/* TODO: Implement AppointmentNotificationsViewInner component */}
        </div>
    );
}