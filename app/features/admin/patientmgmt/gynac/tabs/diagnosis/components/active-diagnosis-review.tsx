
import { useState, useMemo, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { RotateCw, ChevronDown, Activity } from "lucide-react";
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

            const result = await GynacService.getActiveDiagnosis(store.currentPatientId, store.currentVisitId);
            if (result.isData()) {
                // Transform API data to table format
                const transformedData = result.data.map((item: any) => {
                    const diagnosisInitialStatus = item.diagnosisInitialStatus as 'CLINICAL' | 'CONFIRMED' | undefined;

                    return {
                        id: `api-${item.visitDiagnosisId}`,
                        visitDiagnosisId: item.visitDiagnosisId,
                        diagId: item.diagId || 0,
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
    }, [store.currentPatientId, store.currentVisitId]);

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
                        <div className="flex items-center justify-between py-2 mt-4">
                            <div className="flex items-center gap-3">
                                <div className="w-1.5 h-8 bg-amber-400 rounded-full shadow-[0px_0px_8px_rgba(251,191,36,0.4)]" />
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-2">
                                        <div className="p-1 bg-amber-100 rounded-lg">
                                            <Activity className="w-3.5 h-3.5 text-amber-600" />
                                        </div>
                                        <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">
                                            Review Active Diagnoses
                                        </h3>
                                        <span className="px-2 py-0.5 bg-amber-50 text-amber-700 text-[10px] font-bold rounded-full border border-amber-100">
                                            {allDiagnosesForReview.length}
                                        </span>
                                    </div>
                                    <span className="text-[10px] text-slate-400 font-medium uppercase tracking-widest leading-none">
                                        Summary of Patient's Ongoing Conditions
                                    </span>
                                </div>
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
                                    { id: "review", title: "Update Review", colSpan: 4, className: "border-l-2 border-slate-300 bg-gray-200", maximizable: true }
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
