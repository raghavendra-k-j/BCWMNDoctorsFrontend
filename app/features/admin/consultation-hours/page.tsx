import { useRef } from "react";
import { ConsultationHoursContext } from "./context";
import { ConsultationHoursStore } from "./store";

export default function ConsultationHoursPage() {
    const storeRef = useRef<ConsultationHoursStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new ConsultationHoursStore();
    }

    return (
        <ConsultationHoursContext.Provider value={storeRef.current}>
            <PageInner />
        </ConsultationHoursContext.Provider>
    );
}

function PageInner() {
    return (
        <div>
            Main Content of the page
        </div>
    );
}