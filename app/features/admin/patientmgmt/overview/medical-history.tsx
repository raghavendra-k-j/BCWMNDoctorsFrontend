import { observer } from "mobx-react-lite";
import { VISSecondarySection } from "@/features/admin/patientmgmt/components/visit-info-sidebar/sidebar";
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
import { usePatientOverviewStore } from "./store";

export const MedicalHistorySection = observer(({
    title,
    backendKeys,
    renderMode = "card",
    icon: Icon,
    headerBg = "bg-blue-50/30",
    headerFg = "text-blue-900"
}: {
    title: string;
    backendKeys: string[];
    renderMode?: "card" | "flat" | "accordion";
    icon: React.ComponentType<{ className?: string }>;
    headerBg?: string;
    headerFg?: string;
}) => {
    const overviewStore = usePatientOverviewStore();

    let combinedData: any[] = [];
    if (overviewStore.overviewData?.medHisMap) {
        backendKeys.forEach(key => {
            const mapData = overviewStore.overviewData!.medHisMap[key];
            if (mapData && mapData.length > 0) {
                combinedData = combinedData.concat(mapData);
            }
        });
    }

    const state = {
        isLoading: overviewStore.isLoading,
        isLoaded: overviewStore.overviewData !== null,
        isError: overviewStore.error !== null,
        value: combinedData
    };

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
});

const MedicalHistoryTable = ({
    title,
    state,
    renderMode = "card"
}: {
    title: string;
    state: { isLoading: boolean, isLoaded: boolean, isError: boolean, value: any[] };
    renderMode?: "card" | "flat";
}) => {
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
                            <TableHead className="w-[40%] text-secondary text-xs  font-bold uppercase">
                                Condition
                            </TableHead>
                            <TableHead className="w-[20%] text-secondary text-xs  font-bold uppercase">
                                Option
                            </TableHead>
                            <TableHead className="w-[40%] text-secondary  text-xs font-bold uppercase">
                                Plan of Management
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

                                <TableCell className="align-top text-default  whitespace-normal break-words">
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
    backendKeys
}: {
    backendKeys: string[];
}) => {
    const overviewStore = usePatientOverviewStore();

    if (overviewStore.isLoading || !overviewStore.overviewData) {
        return <span className="animate-pulse opacity-50">...</span>;
    }

    let count = 0;
    if (overviewStore.overviewData.medHisMap) {
        backendKeys.forEach(key => {
            const mapData = overviewStore.overviewData!.medHisMap[key];
            if (mapData) {
                count += mapData.length;
            }
        });
    }

    return <>{count}</>;
});
