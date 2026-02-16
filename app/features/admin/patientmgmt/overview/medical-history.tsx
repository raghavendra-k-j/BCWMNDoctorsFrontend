import { useEffect } from "react";
import { Observer, useLocalObservable } from "mobx-react-lite";
import {
    DetailPanelCard,
    DetailPanelHeader,
    DetailPanelTitle,
    DetailPanelContent,
} from "@/features/shared/components/card/detail-panel-card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/ui/components/table";
import { Skeleton } from "@/ui/components/skeleton";
import { usePatientDetailsStore } from "../details/context";
import { DataState } from "@/ui/utils/data-state";
import { getPatientMedicalHistory } from "@/domain/medical-history/services/medical-history-service";
import { MedicalHistoryCategory } from "@/domain/medical-history/models/medical-history-master";
import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import type { PatientMedicalHistory } from "@/domain/medical-history/models/patient-medical-history";

export const MedicalHistoryOverview = ({
    visitCategories = [VisitInternalCategory.GYNAE, VisitInternalCategory.ANC_PNC]
}: {
    visitCategories?: VisitInternalCategory[]
}) => {
    const patientDetailsStore = usePatientDetailsStore();
    const patientId = patientDetailsStore.patientId;

    const store = useLocalObservable(() => ({
        pastHistoryState: DataState.init<PatientMedicalHistory[]>(),
        personalHistoryState: DataState.init<PatientMedicalHistory[]>(),
        familyHistoryState: DataState.init<PatientMedicalHistory[]>(),
        surgicalHistoryState: DataState.init<PatientMedicalHistory[]>(),
        drugAllergiesState: DataState.init<PatientMedicalHistory[]>(),

        async load(patientId: string, categories: VisitInternalCategory[]) {
            this.pastHistoryState = DataState.loading();
            this.personalHistoryState = DataState.loading();
            this.familyHistoryState = DataState.loading();
            this.surgicalHistoryState = DataState.loading();
            this.drugAllergiesState = DataState.loading();

            const fetchHistory = async (category: MedicalHistoryCategory) => {
                const results = await Promise.all(
                    categories.map(visitCategory =>
                        getPatientMedicalHistory({
                            patientId,
                            visitCategory,
                            medicalHistoryCategory: category,
                        })
                    )
                );
                const allData: PatientMedicalHistory[] = [];
                let error = null;

                for (const res of results) {
                    if (res.isData()) {
                        allData.push(...res.getData());
                    } else {
                        error = res.getError();
                    }
                }

                if (error && allData.length === 0) {
                    return DataState.error<PatientMedicalHistory[]>(error);
                }

                // Filter unique by medicalHistoryDataId and only include those where meddIsRisk is true
                const uniqueData = Array.from(new Map(allData.map(item => [item.medicalHistoryDataId, item])).values());
                return DataState.data(uniqueData.filter(item => !!item.meddIsRisk));
            };

            const [past, personal, family, surgical, drugAllergies] = await Promise.all([
                fetchHistory(MedicalHistoryCategory.PAST_MEDICAL_HISTORY),
                fetchHistory(MedicalHistoryCategory.PERSONAL_HISTORY),
                fetchHistory(MedicalHistoryCategory.FAMILY_HISTORY),
                fetchHistory(MedicalHistoryCategory.SURGICAL_HISTORY),
                fetchHistory(MedicalHistoryCategory.DRUG_ALLERGIES),
            ]);

            this.pastHistoryState = past;
            this.personalHistoryState = personal;
            this.familyHistoryState = family;
            this.surgicalHistoryState = surgical;
            this.drugAllergiesState = drugAllergies;
        },
    }));

    useEffect(() => {
        if (patientId) {
            store.load(patientId, visitCategories);
        }
    }, [patientId, visitCategories, store]);

    return (
        <Observer>
            {() => (
                <div className="flex flex-col gap-6">
                    <MedicalHistoryTable
                        title="Past History"
                        state={store.pastHistoryState}
                    />
                    <MedicalHistoryTable
                        title="Personal History"
                        state={store.personalHistoryState}
                    />
                    <MedicalHistoryTable
                        title="Family History"
                        state={store.familyHistoryState}
                    />
                    <MedicalHistoryTable
                        title="Surgical History"
                        state={store.surgicalHistoryState}
                    />
                    <MedicalHistoryTable
                        title="Drug Allergies"
                        state={store.drugAllergiesState}
                    />
                </div>
            )}
        </Observer>
    );
};

const MedicalHistoryTable = ({
    title,
    state,
}: {
    title: string;
    state: DataState<PatientMedicalHistory[]>;
}) => {
    return (
        <DetailPanelCard className="@container/history w-full flex flex-col overflow-hidden h-auto">
            <DetailPanelHeader>
                <DetailPanelTitle>{title}</DetailPanelTitle>
            </DetailPanelHeader>
            <DetailPanelContent className="p-0 flex-1 overflow-x-auto overflow-y-auto max-h-[400px]">
                {state.isLoading && (
                    <div className="p-4 space-y-2">
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-8 w-full" />
                    </div>
                )}

                {state.isLoaded && (
                    <>
                        {state.value.length === 0 ? (
                            <div className="p-6 text-center text-secondary">
                                No records found
                            </div>
                        ) : (
                            <Table className="min-w-[700px]">
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-1/3 text-primary font-bold">Display Disease / Condition</TableHead>
                                        <TableHead className="w-1/4 text-primary font-bold">Since</TableHead>
                                        <TableHead className="w-auto text-primary font-bold">Plan of Mgmt</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {state.value.map((record) => (
                                        <TableRow key={record.medicalHistoryDataId}>
                                            <TableCell className="font-semibold align-top">
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-strong">{record.name}</span>
                                                    {record.meddSelectedOption.length > 0 && (
                                                        <span className="text-sm text-secondary">
                                                            {record.meddSelectedOption.join(", ")}
                                                        </span>
                                                    )}
                                                    {record.meddNotes && (
                                                        <span className="text-secondary text-xs bg-muted/30 p-1 rounded mt-1 border border-dashed border-default">
                                                            Notes: {record.meddNotes}
                                                        </span>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="align-top text-default">
                                                {record.meddSince || "-"}
                                            </TableCell>
                                            <TableCell className="align-top text-default italic">
                                                {record.meddPlanOfManagement || "-"}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </>
                )}

                {state.isError && (
                    <div className="p-4 text-center text-danger">
                        Failed to load data.
                    </div>
                )}
            </DetailPanelContent>
        </DetailPanelCard>
    );
};
