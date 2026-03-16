import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { useMemo } from "react";
import VisitApptContextProvider from "../../../components/visit-appt/view";
import { MedicalHistoryDataContext, MedicalHistoryDataStore } from "../../../medical-history/store";

export function GynaeDataProvider({
    children,
    patientId,
    visitId
}: {
    children: React.ReactNode,
    patientId: string,
    visitId: string | null
}) {
    const medicalHistoryDataStore = useMemo(() => {
        const store = new MedicalHistoryDataStore({
            visitCategory: VisitInternalCategory.GYNAE,
        });
        return store;
    }, [patientId]);
    return (
        <MedicalHistoryDataContext.Provider value={medicalHistoryDataStore}>
            <VisitApptContextProvider
                patientId={patientId}
                visitInternalCategory={VisitInternalCategory.GYNAE}
                visitId={visitId}
            >
                {children}
            </VisitApptContextProvider>
        </MedicalHistoryDataContext.Provider>
    );
}