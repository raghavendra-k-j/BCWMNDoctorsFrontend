import { useRef } from "react";
import { CreateAppointmentContext } from "./context";
import { CreateAppointmentStore } from "./store";

export default function CreateAppointmentLayout() {
    const storeRef = useRef<CreateAppointmentStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new CreateAppointmentStore();
    }

    return (
        <CreateAppointmentContext.Provider value={storeRef.current}>
            <PageInner />
        </CreateAppointmentContext.Provider>
    );
}

function PageInner() {
    return (
        <div>
            Main Content of the page
        </div>
    );
}