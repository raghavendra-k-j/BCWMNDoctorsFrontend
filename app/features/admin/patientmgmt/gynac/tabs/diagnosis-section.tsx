import { useState, useMemo, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { toast } from "sonner";
import { usegyaneStore } from "../addeditgynac/context";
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
import { PreviousVisitsView } from "./diagnosis/previous-visits-view";
import { GynacService } from "../api/services";
import type { PreviousDiagnosisItem } from "../api/model-schema";
import { ReviewActiveDiagnosis } from "./diagnosis/review-active-diagnosis";
import { CurrentDiagnosis } from "./diagnosis/current-diagnosis";


export function DiagnosisView() {
    const store = usegyaneStore();
    const { t } = useTranslation(gynecologyNamespace);
    const [previousDiagnosisData, setPreviousDiagnosisData] = useState<PreviousDiagnosisItem[]>([]);
    const [isLoadingPreviousDiagnosis, setIsLoadingPreviousDiagnosis] = useState(false);

    // Fetch previous diagnosis data from API
    useEffect(() => {
        const fetchPreviousDiagnosis = async () => {
            const patientId = store.currentPatientId;
            const visitId = store.currentVisitId;

            if (!patientId || !visitId || visitId === 0) {
                return;
            }

            setIsLoadingPreviousDiagnosis(true);
            const result = await GynacService.getPreviousDiagnosis(patientId, visitId);

            if (result.isData()) {
                setPreviousDiagnosisData(result.data);
            } else {
                console.error("Failed to fetch previous diagnosis:", result.error);
                toast.error("Failed to load previous diagnosis data");
            }
            setIsLoadingPreviousDiagnosis(false);
        };

        fetchPreviousDiagnosis();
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
                            <SquareTabTrigger value="previous" className="uppercase">
                                <History className="w-4 h-4 mr-2 text-orange-500" />
                                {t("management.diagnosis.previous_visits", "Previous Visits ")}
                                <span className="ml-1">({previousDiagnosisData.length})</span>
                            </SquareTabTrigger>
                        </SquareTabList>
                        <SquareTabContent value="current" className="p-4 bg-gray-50/50">
                            <div className="space-y-4">
                                <ReviewActiveDiagnosis />
                                <CurrentDiagnosis />
                            </div>
                        </SquareTabContent>
                        <SquareTabContent value="previous" className="p-0">
                            <Observer>
                                {() => {
                                    // Transform API data to DiagnosisRow format
                                    const transformedDiagnoses = previousDiagnosisData.map((item) => ({
                                        id: `api-${item.visitDiagnosisId}`,
                                        diagnosis: item.icdCode || "Unknown Diagnosis",
                                        icd: item.icdCode || "",
                                        status: item.diagnosisInitialStatus || "CLINICAL",
                                        plan: item.diagnosisTreatment || "",
                                        notes: item.notes || "",
                                        action: item.diagnosisFinalStatus?.toLowerCase() || "active",
                                        visitNumber: item.visitId
                                    }));

                                    return (
                                        <PreviousVisitsView
                                            diagnoses={transformedDiagnoses}
                                            isLoading={isLoadingPreviousDiagnosis}
                                        />
                                    );
                                }}
                            </Observer>
                        </SquareTabContent>
                    </SquareTab>
                </FormSectionContent>
            </FormCardSection>
        </FormCard>
    );
}

