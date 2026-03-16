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
import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";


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
        pastHistoryState: DataState.data<any[]>([
            {
                medicalHistoryDataId: 1,
                name: "Diabetes Melitus",
                meddSelectedOption: ["Type 2"],
                meddPlanOfManagement: "Monitor blood sugar levels daily",
                meddIsRisk: true
            } as any,
            {
                medicalHistoryDataId: 2,
                name: "Hypertension",
                meddSelectedOption: ["Stage 1"],
                meddPlanOfManagement: "Low salt diet, regular exercise",
                meddIsRisk: true
            } as any
        ]),
        personalHistoryState: DataState.data<any[]>([
            {
                medicalHistoryDataId: 3,
                name: "Smoking",
                meddSelectedOption: ["Ex-smoker"],
                meddPlanOfManagement: "Cessation counseling provided",
                meddIsRisk: true
            } as any
        ]),
        familyHistoryState: DataState.data<any[]>([
            {
                medicalHistoryDataId: 4,
                name: "Breast Cancer",
                meddSelectedOption: ["Mother"],
                meddPlanOfManagement: "Regular screening recommended",
                meddIsRisk: true
            } as any
        ]),
        surgicalHistoryState: DataState.data<any[]>([
            {
                medicalHistoryDataId: 5,
                name: "Appendectomy",
                meddSelectedOption: ["2015"],
                meddPlanOfManagement: "No complications",
                meddIsRisk: true
            } as any
        ]),
        drugAllergiesState: DataState.data<any[]>([
            {
                medicalHistoryDataId: 6,
                name: "Penicillin",
                meddSelectedOption: ["Severe"],
                meddPlanOfManagement: "Avoid all penicillin-based medications",
                meddIsRisk: true
            } as any
        ]),

        async load(patientId: string, categories: VisitInternalCategory[]) {
            // Logic removed for focus on UI
        },
    }));

    useEffect(() => {
        // if (patientId) {
        //     store.load(patientId, visitCategories);
        // }
    }, [patientId, visitCategories, store]);

    return (
        <Observer>
            {() => (
                <div className={cn("flex flex-col", renderMode === "card" ? "gap-6" : "gap-0")}>
                    {(!categoryLimit || categoryLimit.includes("PAST_MEDICAL_HISTORY")) && (
                        <MedicalHistoryTableWrapper
                            title="Past Medical History"
                            state={store.pastHistoryState}
                            renderMode={renderMode}
                            icon={History}
                            headerBg="bg-blue-50/30"
                            headerFg="text-blue-900"
                        />
                    )}
                    {(!categoryLimit || categoryLimit.includes("PERSONAL_HISTORY")) && (
                        <MedicalHistoryTableWrapper
                            title="Personal History"
                            state={store.personalHistoryState}
                            renderMode={renderMode}
                            icon={User}
                            headerBg="bg-orange-50/30"
                            headerFg="text-orange-900"
                        />
                    )}
                    {(!categoryLimit || categoryLimit.includes("FAMILY_HISTORY")) && (
                        <MedicalHistoryTableWrapper
                            title="Family History"
                            state={store.familyHistoryState}
                            renderMode={renderMode}
                            icon={Users}
                            headerBg="bg-emerald-50/30"
                            headerFg="text-emerald-900"
                        />
                    )}
                    {(!categoryLimit || categoryLimit.includes("SURGICAL_HISTORY")) && (
                        <MedicalHistoryTableWrapper
                            title="Surgical History"
                            state={store.surgicalHistoryState}
                            renderMode={renderMode}
                            icon={Scissors}
                            headerBg="bg-blue-50/30"
                            headerFg="text-blue-900"
                        />
                    )}
                    {(!categoryLimit || categoryLimit.includes("DRUG_ALLERGIES")) && (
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
    state: DataState<any[]>;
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
    state: DataState<any[]>;
    renderMode?: "card" | "flat";
}) => {

    // 🚫 Do not render anything if loaded and no data
    if (state.isLoaded && state.value.length === 0) {
        return null;
    }

    const renderContent = () => (
        <>
            {state.isLoading && (
                <div className="p-4 space-y-2">
                    <Skeleton className="h-8 w-full" />
                    <Skeleton className="h-8 w-full" />
                </div>
            )}

            {state.isLoaded && (
                <Table className="w-full">
                    <TableHeader className="bg-transparent">
                        <TableRow className="border-b bg-transparent hover:bg-transparent">
                            <TableHead className="w-auto text-primary font-bold">
                                Conditions
                            </TableHead>
                            <TableHead className="w-auto text-primary font-bold">
                                Options
                            </TableHead>
                            <TableHead className="text-primary font-bold">
                                Plan of Mgmt
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {state.value.map((record) => (
                            <TableRow key={record.medicalHistoryDataId}>
                                <TableCell className="font-semibold align-top">
                                    <span className="text-strong">{record.name}</span>
                                </TableCell>

                                <TableCell className="align-top">
                                    {record.meddSelectedOption?.length > 0
                                        ? record.meddSelectedOption.join(", ")
                                        : "-"}
                                </TableCell>

                                <TableCell className="align-top text-default italic whitespace-normal break-words">
                                    {record.meddPlanOfManagement || "-"}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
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
    medicalHistoryCategory: any;
}) => {
    const store = useLocalObservable(() => ({
        count: 0,
        loaded: false,
        async load() {
            // Mocking count for UI
            this.count = 2;
            this.loaded = true;
        }
    }));

    useEffect(() => {
        store.load();
    }, [patientId, visitCategories, medicalHistoryCategory, store]);

    if (!store.loaded) return <span className="animate-pulse opacity-50">...</span>;
    return <>{store.count}</>;
});
