
import { useState, useMemo, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { RotateCw, ChevronDown } from "lucide-react";
import { Button } from "@/ui/components/button/button";
import { cn } from "@/ui/utils/cn";
import { TableWithForm, type TableWithFormColumn } from "@/features/shared/components/datatable/doubleheaderwithexpand-collpase";
import { usegyaneStore } from "../../../gynaecological-visit-form/context";
import { GynacService } from "../../../api/services/services";
import { getActionColumns } from "./review-active-diagnosis-actions";
import { getReadOnlyColumns } from "./read-only-review-active";

export function ReviewActiveDiagnosis() {
    const store = usegyaneStore();
    const [isActiveDiagnosesExpanded, setIsActiveDiagnosesExpanded] = useState(true);
    const [activeDiagnosesData, setActiveDiagnosesData] = useState<any[]>([]); // Use appropriate type if available or infer

    // Fetch active diagnoses
    useEffect(() => {
        const fetchActiveDiagnoses = async () => {
            if (!store.currentPatientId) return;

            const result = await GynacService.getActiveDiagnosis(store.currentPatientId);
            if (result.isData()) {
                // Transform API data to table format
                const transformedData = result.data.map((item: any) => {
                    const diagnosisInitialStatus = item.diagnosisInitialStatus as 'CLINICAL' | 'CONFIRMED' | undefined;

                    return {
                        id: `api-${item.visitDiagnosisId}`,
                        diagnosis: item.diagnosisName || item.icdCode || "Unknown Diagnosis",
                        diagnosisName: item.diagnosisName || item.icdCode || "",
                        icd: item.icdCode || "",
                        status: diagnosisInitialStatus || "CLINICAL",
                        plan: item.diagnosisTreatment || "",
                        notes: item.notes || "",
                        // Fields for actions (ReviewActiveDiagnosisActions)
                        action: "", // Default
                        newStatus: diagnosisInitialStatus || "CLINICAL",
                        newPlan: undefined,
                        newNotes: undefined,
                        visitNumber: item.visitId
                    };
                });
                setActiveDiagnosesData(transformedData);
                // Also update store if this view is meant to drive the store's active diagnoses for submission
                // For now, I will just display them here. If they need to be editable via store actions, 
                // those actions need to know about these rows. 
                // If I populate store.activeDiagnoses, it might be better. 
                // But the user said "api mapped show only for the ... read-only-review-active.tsx"
                // which is used here. 
                // Let's populate the local state and use that for display.
                // However, `getActionColumns` uses `store.updateActiveDiagnosisRow`. 
                // So these rows MUST be in the store for actions to work.
                store.diagnosisStore.activeDiagnoses = transformedData;
            }
        };

        fetchActiveDiagnoses();
    }, [store.currentPatientId]);

    const activeColumns: TableWithFormColumn<any>[] = useMemo(() => [
        ...getReadOnlyColumns(),
        ...getActionColumns(store.diagnosisStore)
    ], [store]);

    return (
        <Observer>
            {() => {
                const isEditMode = store.currentVisitId > 0;
                // Use the data residing in the store (which we populated from API)
                const allDiagnosesForReview = store.activeDiagnoses;

                if (!allDiagnosesForReview || allDiagnosesForReview.length === 0) return null;

                return (
                    <>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-1 h-6 bg-yellow-400 rounded-full" />
                                <RotateCw className="w-4 h-4 text-yellow-500" />
                                <h3 className="text-sm font-bold text-gray-700 uppercase">Review Active Diagnoses ({allDiagnosesForReview.length})</h3>
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => setIsActiveDiagnosesExpanded(!isActiveDiagnosesExpanded)}
                                className="h-8 px-2"
                            >
                                <ChevronDown className={cn("w-4 h-4 transition-transform", isActiveDiagnosesExpanded ? "" : "rotate-180")} />
                            </Button>
                        </div>
                        {isActiveDiagnosesExpanded && (
                            <TableWithForm
                                columns={activeColumns}
                                topHeaderGroups={[
                                    { id: "info", title: "Existing Diagnosis Info", colSpan: 5, maximizable: true },
                                    { id: "review", title: "Update Review", colSpan: 4, className: "border-l-2 border-slate-300 bg-gray-200/50", maximizable: true }
                                ]}
                                data={allDiagnosesForReview}
                                compact
                                maxHeight="250px"
                                className="border border-gray-300 rounded-lg bg-white shadow-sm"
                            />
                        )}
                    </>
                );
            }}
        </Observer>
    );
}
