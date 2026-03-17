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
import { usePatientOverviewStore } from "./store";


export const MedicalHistoryOverview = observer(({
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
    const overviewStore = usePatientOverviewStore();

    const pastHistoryState = {
        isLoading: overviewStore.isLoading,
        isLoaded: overviewStore.overviewData !== null,
        isError: overviewStore.error !== null,
        value: overviewStore.overviewData?.medHisMap?.["Gynae-Past-Medical-History"] || []
    };

    return (
        <div className={cn("flex flex-col", renderMode === "card" ? "gap-6" : "gap-0")}>
            {(!categoryLimit || categoryLimit.includes("PAST_MEDICAL_HISTORY")) && (
                <MedicalHistoryTableWrapper
                    title="Past Medical History"
                    state={pastHistoryState as any}
                    renderMode={renderMode}
                    icon={History}
                    headerBg="bg-blue-50/30"
                    headerFg="text-blue-900"
                />
            )}
        </div>
    );
});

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
                            <TableRow key={record.patientMedHistoryId}>
                                <TableCell className="font-semibold align-top">
                                    <span className="text-strong">{record.name}</span>
                                </TableCell>

                                <TableCell className="align-top whitespace-pre-wrap">
                                    {record.selectedOptions || "-"}
                                </TableCell>

                                <TableCell className="align-top text-default italic whitespace-normal break-words">
                                    {record.planOfManagement || "-"}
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
    const overviewStore = usePatientOverviewStore();

    if (overviewStore.isLoading || !overviewStore.overviewData) {
        return <span className="animate-pulse opacity-50">...</span>;
    }

    const pastHistory = overviewStore.overviewData.medHisMap?.["Gynae-Past-Medical-History"] || [];
    return <>{pastHistory.length}</>;
});
