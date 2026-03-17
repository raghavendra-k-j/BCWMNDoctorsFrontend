import { useEffect, useState } from "react";
import { Observer } from "mobx-react-lite";
import { AdminContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { usePatientDetailsStore } from "../../details/context";
import { AncAccordionList } from "../components/anc-accordion-list";
import { AncSummaryHeader } from "../components/anc-summary-header";
import { GynaeSummaryHeader } from "../components/gynae-summary-header";
import { GynaeAccordionList } from "../components/gynae-accordion-list";
import { type OverviewTab, OverviewTabs } from "../components/overview-tabs";
import { ReportsTab } from "../components/reports-tab";
import { usePatientOverviewStores } from "../layout/hooks/use-patient-overview-stores";
import { useAccordion } from "../layout/hooks/useaccordion";
import { getPregnancyRisks, getGynaeRisks } from "../utils/risk-calculator";
import { PatientOverviewContext } from "../store";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { Skeleton } from "@/ui/components/skeleton";
import { ApiError } from "@/infra/api/api-error";


// Placeholder counts — replace with real selectors/stores as needed
const TAB_COUNTS = { gynae: 5, anc: 11, reports: 8 };

export function PatientOverviewPage() {
    const patientDetailsStore = usePatientDetailsStore();
    const { patientId, hasActivePregnancy } = patientDetailsStore;

    const { pregStore, obsSummaryStore, overviewStore } = usePatientOverviewStores(patientId);
    const { expandedItems, allExpanded, toggleItem, toggleAll } = useAccordion();

    const [activeTab, setActiveTab] = useState<OverviewTab>("gynae");

    // Always default to gynae tab initially regardless of pregnancy status
    useEffect(() => {
        setActiveTab("gynae");
    }, []);

    return (
        <PatientOverviewContext.Provider value={overviewStore}>
            <AdminContainer scrollable={false} className="flex flex-col h-full overflow-hidden">
                <Observer>
                    {() => {
                        const patientDetails = patientDetailsStore.patientDetails;
                        const pregnancyRisks = getPregnancyRisks(patientDetails);
                        const gynaeRisks = getGynaeRisks(patientDetails);

                        if (overviewStore.isLoading) {
                            return (
                                <div className="flex-1 flex items-center justify-center p-8">
                                    <div className="space-y-4 w-full max-w-2xl">
                                        <Skeleton className="h-12 w-full" />
                                        <Skeleton className="h-32 w-full" />
                                        <div className="grid grid-cols-2 gap-4">
                                            <Skeleton className="h-64 w-full" />
                                            <Skeleton className="h-64 w-full" />
                                        </div>
                                    </div>
                                </div>
                            );
                        }

                        if (overviewStore.error) {
                            const error = overviewStore.error;
                            if (error instanceof ApiError && error.statusCode === 403) {
                                return (
                                    <div className="flex-1 flex items-center justify-center">
                                        <AdminPageForbidden />
                                    </div>
                                );
                            }
                            return (
                                <div className="flex-1 flex items-center justify-center">
                                    <AdminPageError
                                        appError={error}
                                        onRetry={() => patientId && overviewStore.fetchOverview(patientId)}
                                    />
                                </div>
                            );
                        }

                        if (!overviewStore.overviewData) return null;

                        return (
                            <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
                                {/* Tab bar */}
                                <OverviewTabs
                                    activeTab={activeTab}
                                    hasActivePregnancy={hasActivePregnancy}
                                    counts={TAB_COUNTS}
                                    onTabChange={setActiveTab}
                                />

                                {/* ANC fixed header */}
                                {activeTab === "anc" && hasActivePregnancy && (
                                    <AncSummaryHeader
                                        pregStore={pregStore}
                                        obsSummaryStore={obsSummaryStore}
                                        allExpanded={allExpanded}
                                        onToggleAll={toggleAll}
                                        pregnancyRisks={pregnancyRisks}
                                    />
                                )}

                                {/* Gynae fixed header */}
                                {activeTab === "gynae" && (
                                    <GynaeSummaryHeader
                                        allExpanded={allExpanded}
                                        onToggleAll={toggleAll}
                                        gynaeRisks={gynaeRisks}
                                    />
                                )}

                                {/* Scrollable content area */}
                                <div className="flex-1 overflow-y-auto">
                                    {activeTab === "gynae" && (
                                        <GynaeAccordionList
                                            patientId={patientId}
                                            expandedItems={expandedItems}
                                            onToggleItem={toggleItem}
                                        />
                                    )}

                                    {activeTab === "anc" && hasActivePregnancy && (
                                        <AncAccordionList
                                            patientId={patientId}
                                            pregnancyRisks={pregnancyRisks}
                                            expandedItems={expandedItems}
                                            onToggleItem={toggleItem}
                                        />
                                    )}

                                    {activeTab === "reports" && <ReportsTab />}
                                </div>
                            </div>
                        );
                    }}
                </Observer>
            </AdminContainer>
        </PatientOverviewContext.Provider>
    );
}