import { useRef } from "react";
import { ConsultationTimeContext } from "./context";
import { ConsultationTimeStore } from "./store";

export default function ConsultationTimePage() {
    const storeRef = useRef<ConsultationTimeStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new ConsultationTimeStore();
    }

    return (
        <ConsultationTimeContext.Provider value={storeRef.current}>
            <PageInner />
        </ConsultationTimeContext.Provider>
    );
}

function PageInner() {
    return (
        <div>
            Consultation Time Page Content
        </div>
    );
}