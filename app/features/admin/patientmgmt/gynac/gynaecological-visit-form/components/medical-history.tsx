import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { useMemo } from "react";
import VisitApptContextProvider from "../../../components/visit-appt/view";
import { MedicalHistoryDataContext, MedicalHistoryDataStore } from "../../../medical-history/store";
import { buildDataProviders } from "../../../medical-history/utils";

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
        store.setDataProvider(buildDataProviders({
            patientId: patientId,
            visitCategory: VisitInternalCategory.GYNAE,
            pregnancyEpisodeId: null,
            visitId: visitId,
        }));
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