import { useState, useEffect } from "react";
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
import type { DiagnosisFlowItem } from "../../api/index/gynac-model-schema";

//Diagnosis Tabs Components
import { ReviewActiveDiagnosis } from "./diagnosis/components/active-diagnosis-review";
import { CurrentDiagnosis } from "./diagnosis/components/current-diagnosis";
import DiagnosisHistoryTable from "./diagnosis/components/table-view-history";
import { TableModalProvider } from "@/features/shared/components/datatable/tablemodal";
import { GynacService } from "../../api/services/gynac-services/services";

export function DiagnosisView() {
    const store = usegyaneStore();
    const { t } = useTranslation(gynecologyNamespace);
    const [previousDiagnosisData, setPreviousDiagnosisData] = useState<DiagnosisFlowItem[]>([]);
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
                const historyFlowResult = await GynacService.getDiagnosisFlow(patientId, visitId);

                if (historyFlowResult.isData()) {
                    setPreviousDiagnosisData(historyFlowResult.data);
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
                                {t("management.diagnosis.current_encounter")}
                            </SquareTabTrigger>
                            {previousDiagnosisData.length > 0 && (
                                <SquareTabTrigger value="history" className="uppercase">
                                    <History className="text-orange-500" />
                                    <span>History</span>
                                </SquareTabTrigger>
                            )}
                        </SquareTabList>

                        <SquareTabContent value="current" className="p-4 bg-gray-50/50">
                            <fieldset disabled={store.isReadOnly} className="contents space-y-4">
                                <div className="space-y-4">
                                    <ReviewActiveDiagnosis />
                                    <CurrentDiagnosis />
                                </div>
                            </fieldset>
                        </SquareTabContent>

                        {previousDiagnosisData.length > 0 && (
                            <SquareTabContent value="history" className="p-0">
                                <TableModalProvider>
                                    <DiagnosisHistoryTable
                                        data={previousDiagnosisData}
                                        isLoading={isLoadingPreviousDiagnosis}
                                    />
                                </TableModalProvider>
                            </SquareTabContent>
                        )}
                    </SquareTab>
                </FormSectionContent>
            </FormCardSection>
        </FormCard>
    );
}