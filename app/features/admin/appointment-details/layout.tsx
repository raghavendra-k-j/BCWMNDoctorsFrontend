import { useRef } from "react";
import { AppointmentDetailsContext } from "./context";
import { AppointmentDetailsStore } from "./store";

export default function AppointmentDetailsLayout() {
    const storeRef = useRef<AppointmentDetailsStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new AppointmentDetailsStore();
    }

    return (
        <AppointmentDetailsContext.Provider value={storeRef.current}>
            <PageInner />
        </AppointmentDetailsContext.Provider>
    );
}

function PageInner() {
    return (
        <div>
            Main Content of the page
        </div>
    );
}