import { useEffect } from "react";
import { Observer, useLocalObservable, observer } from "mobx-react-lite";
import { History, Users, User, Scissors, ShieldAlert } from "lucide-react";
import { VISSecondarySection } from "@/features/admin/patientmgmt/components/visit-info-sidebar/sidebar";
import { cn } from "@/ui/utils/cn";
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
    visitCategories = [VisitInternalCategory.GYNAE, VisitInternalCategory.ANC_PNC],
    renderMode = "card",
    categoryLimit,
    showOnlyRisks = true
}: {
    visitCategories?: VisitInternalCategory[];
    renderMode?: "card" | "flat" | "accordion";
    categoryLimit?: string[];
    showOnlyRisks?: boolean;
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

                // Filter unique by medicalHistoryDataId
                const uniqueData = Array.from(new Map(allData.map(item => [item.medicalHistoryDataId, item])).values());

                // Filter by risk if requested
                const finalData = showOnlyRisks
                    ? uniqueData.filter(item => item.meddIsRisk === true)
                    : uniqueData;

                return DataState.data(finalData);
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
                <div className={cn("flex flex-col", renderMode === "card" ? "gap-6" : "gap-0")}>
                    {(!categoryLimit || categoryLimit.includes(MedicalHistoryCategory.PAST_MEDICAL_HISTORY.value)) && (
                        <MedicalHistoryTableWrapper
                            title="Past Medical History"
                            state={store.pastHistoryState}
                            renderMode={renderMode}
                            icon={History}
                            headerBg="bg-blue-50/30"
                            headerFg="text-blue-900"
                        />
                    )}
                    {(!categoryLimit || categoryLimit.includes(MedicalHistoryCategory.PERSONAL_HISTORY.value)) && (
                        <MedicalHistoryTableWrapper
                            title="Personal History"
                            state={store.personalHistoryState}
                            renderMode={renderMode}
                            icon={User}
                            headerBg="bg-orange-50/30"
                            headerFg="text-orange-900"
                        />
                    )}
                    {(!categoryLimit || categoryLimit.includes(MedicalHistoryCategory.FAMILY_HISTORY.value)) && (
                        <MedicalHistoryTableWrapper
                            title="Family History"
                            state={store.familyHistoryState}
                            renderMode={renderMode}
                            icon={Users}
                            headerBg="bg-emerald-50/30"
                            headerFg="text-emerald-900"
                        />
                    )}
                    {(!categoryLimit || categoryLimit.includes(MedicalHistoryCategory.SURGICAL_HISTORY.value)) && (
                        <MedicalHistoryTableWrapper
                            title="Surgical History"
                            state={store.surgicalHistoryState}
                            renderMode={renderMode}
                            icon={Scissors}
                            headerBg="bg-blue-50/30"
                            headerFg="text-blue-900"
                        />
                    )}
                    {(!categoryLimit || categoryLimit.includes(MedicalHistoryCategory.DRUG_ALLERGIES.value)) && (
                        <MedicalHistoryTableWrapper
                            title="Drug Allergies"
                            state={store.drugAllergiesState}
                            renderMode={renderMode}
                            icon={ShieldAlert}
                            headerBg="bg-rose-50/30"
                            headerFg="text-rose-900"
                        />
                    )}
                </div>
            )}
        </Observer>
    );
};

const MedicalHistoryTableWrapper = ({
    title,
    state,
    renderMode,
    icon: Icon,
    headerBg,
    headerFg
}: {
    title: string;
    state: DataState<PatientMedicalHistory[]>;
    renderMode: "card" | "flat" | "accordion";
    icon: React.ComponentType<{ className?: string }>;
    headerBg: string;
    headerFg: string;
}) => {
    if (renderMode === "accordion") {
        return (
            <VISSecondarySection
                title={title}
                defaultOpen={true}
                icon={Icon}
                headerBg={headerBg}
                headerFg={headerFg}
            >
                <div className="py-2 px-4 bg-white/40">
                    <MedicalHistoryTable title={title} state={state} renderMode="flat" />
                </div>
            </VISSecondarySection>
        );
    }

    return (
        <MedicalHistoryTable title={title} state={state} renderMode={renderMode === "flat" ? "flat" : "card"} />
    );
};

const MedicalHistoryTable = ({
    title,
    state,
    renderMode = "card"
}: {
    title: string;
    state: DataState<PatientMedicalHistory[]>;
    renderMode?: "card" | "flat";
}) => {
    const renderContent = () => (
        <>
            {state.isLoading && (
                <div className="p-4 space-y-2">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                </div>
            )}

            {state.isLoaded && (
                <>
                    {state.value.length === 0 ? (
                        <div className="p-6 text-center text-secondary italic text-sm">
                            No {title.toLowerCase()} recorded
                        </div>
                    ) : (
                        <Table className="w-full">
                            <TableHeader className="bg-transparent">
                                <TableRow className="border-b bg-transparent hover:bg-transparent">
                                    <TableHead className="w-auto text-primary font-bold">Disease / Condition</TableHead>
                                    <TableHead className=" text-primary font-bold">Plan of Mgmt</TableHead>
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

                                            </div>
                                        </TableCell>
                                        <TableCell className="align-top text-default italic whitespace-normal break-words">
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
                <div className="p-4 text-center text-danger text-sm">
                    Failed to load {title.toLowerCase()}.
                </div>
            )}
        </>
    );

    if (renderMode === "flat") {
        return renderContent();
    }
    return (
        <DetailPanelCard className="@container/history w-full flex flex-col overflow-hidden h-auto">
            <DetailPanelHeader>
                <DetailPanelTitle>{title}</DetailPanelTitle>
            </DetailPanelHeader>
            <DetailPanelContent className="p-0 flex-1 overflow-x-auto overflow-y-auto max-h-[400px]">
                {renderContent()}
            </DetailPanelContent>
        </DetailPanelCard>
    );
};

export const MedicalHistoryRecordCount = observer(({
    patientId,
    visitCategories,
    medicalHistoryCategory
}: {
    patientId: string;
    visitCategories: VisitInternalCategory[];
    medicalHistoryCategory: MedicalHistoryCategory;
}) => {
    const store = useLocalObservable(() => ({
        count: 0,
        loaded: false,
        async load() {
            const results = await Promise.all(
                visitCategories.map(visitCategory =>
                    getPatientMedicalHistory({
                        patientId,
                        visitCategory,
                        medicalHistoryCategory,
                    })
                )
            );
            const allData: PatientMedicalHistory[] = [];
            for (const res of results) {
                if (res.isData()) {
                    allData.push(...res.getData());
                }
            }
            const uniqueData = Array.from(new Map(allData.map(item => [item.medicalHistoryDataId, item])).values());

            // Previous logic: only count risks for summary
            const riskData = uniqueData.filter(item => item.meddIsRisk === true);

            this.count = riskData.length;
            this.loaded = true;
        }
    }));

    useEffect(() => {
        if (patientId) store.load();
    }, [patientId, visitCategories, medicalHistoryCategory, store]);

    if (!store.loaded) return <span className="animate-pulse opacity-50">...</span>;
    return <>{store.count}</>;
});
