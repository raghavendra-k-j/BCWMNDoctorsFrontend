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
import { PageError } from "@/features/common/shared/components/page-error";
import { PageForbidden } from "@/features/common/shared/components/page-forbidden";
import { Skeleton } from "@/ui/components/skeleton";
import { ApiError } from "@/infra/api/api-error";



export function PatientOverviewPage() {
    const patientDetailsStore = usePatientDetailsStore();
    const { patientId, hasActivePregnancy } = patientDetailsStore;

    const { pregStore, obsSummaryStore, overviewStore } = usePatientOverviewStores(patientId);
    const { expandedItems, allExpanded, toggleItem, toggleAll } = useAccordion();

    const [activeTab, setActiveTab] = useState<OverviewTab>("gynae");

    // Auto-tab selection logic moved to OverviewTabs component where it functions correctly

    return (
        <PatientOverviewContext.Provider value={overviewStore}>
            <AdminContainer scrollable={false} className="flex flex-col h-full overflow-hidden">
                <Observer>
                    {() => {
                        const patientDetails = patientDetailsStore.patientDetails;
                        const pregnancyRisks = getPregnancyRisks(patientDetails);
                        const gynaeRisks = getGynaeRisks(patientDetails);

                        const overview = overviewStore.overviewData;

                        // Calculate dynamic counts for tabs
                        const gynaeCount = (() => {
                            if (!overview?.medHisMap) return 0;
                            const m = overview.medHisMap;
                            let count = 0;
                            count += (m["Gynae-Past-Medical-History"]?.length || 0) + (m["Gynae-Past-Medical-history"]?.length || 0);
                            count += (m["Gynae-Surgical-History"]?.length || 0) + (m["Gynae-Surgical-history"]?.length || 0);
                            count += (m["Gynae-Family-History"]?.length || 0) + (m["Gynae-Family-history"]?.length || 0);
                            count += (m["Gynae-Personal-history"]?.length || 0) + (m["Gynae-Personal-History"]?.length || 0) + (m["Gynae-Peronal-history"]?.length || 0);
                            count += (m["Gynae-Drug-Allergies"]?.length || 0);
                            return count;
                        })();

                        const ancCount = (() => {
                            if (!overview) return 0;
                            let count = (overview.obstetricHistory?.length || 0) + (overview.visitHistory?.length || 0);
                            if (overview.medHisMap) {
                                const m = overview.medHisMap;
                                count += (m["ANC-Past-Medical-History"]?.length || 0) + (m["ANC-Past-Medical-history"]?.length || 0);
                                count += (m["ANC-Surgical-History"]?.length || 0) + (m["ANC-Surgical-history"]?.length || 0);
                                count += (m["ANC-Family-History"]?.length || 0) + (m["ANC-Family-history"]?.length || 0);
                                count += (m["ANC-Personal-history"]?.length || 0) + (m["ANC-Personal-History"]?.length || 0);
                                count += (m["ANC-Drug-Allergies"]?.length || 0);
                            }
                            return count;
                        })();

                        // Holder for investigations count (mocked for now, or could fetch)
                        const investigationsCount = 1;

                        const dynamicCounts = {
                            gynae: gynaeCount,
                            anc: ancCount,
                            reports: investigationsCount
                        };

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
                                        <PageForbidden />
                                    </div>
                                );
                            }
                            return (
                                <div className="flex-1 flex items-center justify-center">
                                    <PageError
                                        error={error}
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
                                    counts={dynamicCounts}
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

                                {/* Gynae fixed header - hidden if no data */}
                                {activeTab === "gynae" && gynaeCount > 0 && (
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