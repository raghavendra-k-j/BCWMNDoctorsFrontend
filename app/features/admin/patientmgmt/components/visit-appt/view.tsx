import type { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { useEffect, useMemo } from "react";
import { VisitApptContext, VisitApptStore } from "./store";

export default function VisitApptContextProvider({
    patientId,
    visitInternalCategory,
    visitId,
    children,
}: {
    patientId: string,
    visitInternalCategory: VisitInternalCategory,
    visitId: string | null,
    children: React.ReactNode,
}) {
    const store = useMemo(() => new VisitApptStore({
        patientId,
        visitInternalCategory,
        visitId
    }), [visitInternalCategory, visitId, patientId]);

    useEffect(() => {
        store.mount();
        return () => {
            store.unmount();
        }
    }, [store]);

    return (
        <VisitApptContext.Provider value={store}>
            {children}
        </VisitApptContext.Provider>
    )
}