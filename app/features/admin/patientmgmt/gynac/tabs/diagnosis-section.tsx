import { useState, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { toast } from "sonner";
import { usegyaneStore } from "../gynaecological-visit-form/context";
import {
    FormCard,
    FormCardSection,
    FormSectionHeader,
    FormSectionTitle,
    FormSectionContent,
} from "@/features/shared/components/card/form-card";
import { useTranslation } from "react-i18next";
import { gynecologyNamespace } from "@/i18n/namespaces";
import { SquareTab, SquareTabList, SquareTabTrigger, SquareTabContent } from "@/ui/components/tabs/square-tabs";
import { Activity, History } from "lucide-react";
import { PreviousVisitsView } from "./diagnosis/components/previous-visits-view";
import { GynacService } from "../api/services/services";
import type { PreviousDiagnosisItem, DiagnosisFlowItem } from "../api/model-schema";

//Diagnosis Tabs Components
import { ReviewActiveDiagnosis } from "./diagnosis/components/active-diagnosis-review";
import { CurrentDiagnosis } from "./diagnosis/components/current-diagnosis";
import DiagnosisHistoryTable from "./diagnosis/components/table-view-history";
export function DiagnosisView() {
    const store = usegyaneStore();
    const { t } = useTranslation(gynecologyNamespace);
    const [previousDiagnosisData, setPreviousDiagnosisData] = useState<DiagnosisFlowItem[]>([]);
    const [lastVisitData, setLastVisitData] = useState<PreviousDiagnosisItem[]>([]);
    const [isLoadingPreviousDiagnosis, setIsLoadingPreviousDiagnosis] = useState(false);

    // Fetch previous diagnosis data from API
    useEffect(() => {
        const fetchDiagnosisData = async () => {
            const patientId = store.currentPatientId;
            const visitId = store.currentVisitId;

            if (!patientId || !visitId || visitId === 0) {
                return;
            }

            setIsLoadingPreviousDiagnosis(true);
            try {
                const [historyFlowResult, lastVisitResult] = await Promise.all([
                    GynacService.getDiagnosisFlow(patientId, visitId),
                    GynacService.getPreviousDiagnosis(patientId, visitId)
                ]);

                if (historyFlowResult.isData()) {
                    setPreviousDiagnosisData(historyFlowResult.data);
                }

                if (lastVisitResult.isData()) {
                    setLastVisitData(lastVisitResult.data);
                }
            } catch (error) {
                toast.error("Failed to load diagnosis data");
            } finally {
                setIsLoadingPreviousDiagnosis(false);
            }
        };

        fetchDiagnosisData();
    }, [store.currentPatientId, store.currentVisitId]);

    return (
        <FormCard>
            <FormCardSection>
                <FormSectionHeader>
                    <FormSectionTitle>{t("management.diagnosis.title", "Diagnosis Management")}</FormSectionTitle>
                </FormSectionHeader>
                <FormSectionContent className="p-0">
                    <SquareTab defaultValue="current">
                        <SquareTabList className="px-4 pt-2">
                            <SquareTabTrigger value="current" className="uppercase">
                                <Activity className="w-4 h-4 mr-2 text-blue-500" />
                                {t("management.diagnosis.current_encounter", "Current Encounter")}
                            </SquareTabTrigger>
                            {/* {previousDiagnosisData.length > 0 && (
                                <SquareTabTrigger value="previous" className="uppercase">
                                    <History className="w-4 h-4 mr-2 text-orange-500" />
                                    {t("management.diagnosis.previous_visits", "Previous Visits ")}
                                    <span className="ml-1">({previousDiagnosisData.length})</span>
                                </SquareTabTrigger>

                            )} */}
                            {previousDiagnosisData.length > 0 && (
                                <SquareTabTrigger value="history" className="uppercase">
                                    <History className=" text-orange-500" />
                                    <span >History</span>
                                </SquareTabTrigger>
                            )}
                        </SquareTabList>

                        <SquareTabContent value="current" className="p-4 bg-gray-50/50">
                            <div className="space-y-4">
                                <ReviewActiveDiagnosis />
                                <CurrentDiagnosis />
                            </div>
                        </SquareTabContent>

                        {previousDiagnosisData.length > 0 && (
                            <SquareTabContent value="history" className="p-0">
                                <DiagnosisHistoryTable
                                    data={previousDiagnosisData}
                                    isLoading={isLoadingPreviousDiagnosis}
                                />
                            </SquareTabContent>
                        )}

                        {/* {previousDiagnosisData.length > 0 && (
                            <SquareTabContent value="previous" className="p-0">
                                <Observer>
                                    {() => {
                                        // Transform Diagnosis Flow data for Previous History (Left side)
                                        const transformedHistoryDiagnoses = previousDiagnosisData.flatMap((item: DiagnosisFlowItem) => {
                                            const rootRow = {
                                                id: `api-${item.visitDiagnosisId}`,
                                                diagnosis: item.diagnosisName || item.icdCode || "Unknown Diagnosis",
                                                icd: item.icdCode || "",
                                                status: item.initialOrigin || item.diagnosisInitialStatus || "CLINICAL",
                                                plan: item.diagnosisTreatment || "",
                                                notes: item.notes || "",
                                                action: item.status || " Active",
                                                visitNumber: item.visitId
                                            };

                                            const followUpsFromDetails = (item.followUpChildDetails || []).map((fu: any) => ({
                                                id: `fu-${fu.diagnosisFollowupId || fu.visitDiagnosisId}`,
                                                diagnosis: fu.diagnosisName || item.diagnosisName || "Unknown Diagnosis",
                                                icd: item.icdCode || "",
                                                status: fu.origin || "CLINICAL",
                                                plan: fu.treatment || "",
                                                notes: fu.notes || "",
                                                action: fu.diagnosisStatus || " Active",
                                                visitNumber: fu.finalVisitId
                                            }));

                                            const followUpsFromLegacy = (item.followUps || []).map((fu) => ({
                                                id: `fu-${fu.diagnosisFollowupId}`,
                                                diagnosis: item.diagnosisName || item.icdCode || "Unknown Diagnosis",
                                                icd: item.icdCode || "",
                                                status: fu.initialOrigin || "CLINICAL",
                                                plan: fu.treatment || "",
                                                notes: fu.notes || "",
                                                action: fu.diagnosisStatus || " Active",
                                                visitNumber: fu.visitId
                                            }));

                                            return [rootRow, ...followUpsFromDetails, ...followUpsFromLegacy];
                                        });

                                        // Transform Last Visit data for Last Visit (Right side)
                                        const transformedLastVisitDiagnoses = lastVisitData.map((item) => ({
                                            id: `api-last-${item.visitDiagnosisId}`,
                                            diagnosis: item.diagnosisName || item.icdCode || "Unknown Diagnosis",
                                            icd: item.icdCode || "",
                                            status: item.diagnosisInitialStatus || "CLINICAL",
                                            plan: item.diagnosisTreatment || "",
                                            notes: item.notes || "",
                                            action: item.diagnosisFinalStatus?.toLowerCase() || "active",
                                            visitNumber: item.visitId
                                        }));

                                        return (
                                            //Previous Visits View:-Display data from bakend all time visits diagonsis
                                            <PreviousVisitsView
                                                diagnoses={transformedHistoryDiagnoses}
                                                lastVisitDiagnoses={transformedLastVisitDiagnoses}
                                                isLoading={isLoadingPreviousDiagnosis}
                                            />
                                        );
                                    }}
                                </Observer>
                            </SquareTabContent>
                        )} */}
                    </SquareTab>
                </FormSectionContent>
            </FormCardSection>
        </FormCard>
    );
}

