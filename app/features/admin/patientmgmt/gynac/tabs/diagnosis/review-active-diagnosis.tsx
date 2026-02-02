
import { useState, useMemo, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { RotateCw, ChevronDown, Eye } from "lucide-react";
import { Button } from "@/ui/components/button/button";
import { cn } from "@/ui/utils/cn";
import { TableWithForm, type TableWithFormColumn } from "@/features/shared/components/datatable/table-diagonsis";
import { formatDate } from "@/core/utils/date-fmt";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select/select";
import { Textarea } from "@/ui/components/textarea/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { usegyaneStore } from "../../addeditgynac/context";
import { getReadOnlyColumns } from "./read-only-review-active";
import { getActionColumns } from "./review-active-diagnosis-actions";
import { GynacService } from "../../api/services";
import { BackendTranscriber } from "@/features/transcribe";

export function ReviewActiveDiagnosis() {
    const store = usegyaneStore();
    const [isActiveDiagnosesExpanded, setIsActiveDiagnosesExpanded] = useState(true);
    const [activeDiagnosesData, setActiveDiagnosesData] = useState<any[]>([]); // Use appropriate type if available or infer

    const transcriber = useMemo(() => new BackendTranscriber(), []);

    // Fetch active diagnoses
    useEffect(() => {
        const fetchActiveDiagnoses = async () => {
            if (!store.currentPatientId) return;

            const result = await GynacService.getActiveDiagnosis(store.currentPatientId);
            if (result.isData()) {
                // Transform API data to table format
                const transformedData = result.data.map((item: any) => ({
                    id: `api-${item.visitDiagnosisId}`,
                    diagnosis: item.diagnosisName || item.icdCode || "Unknown Diagnosis",
                    icd: item.icdCode || "",
                    status: item.diagnosisInitialStatus || "CLINICAL",
                    plan: item.diagnosisTreatment || "",
                    notes: item.notes || "",
                    // Fields for actions (ReviewActiveDiagnosisActions)
                    action: "Maintain Active", // Default
                    newStatus: undefined,
                    newPlan: undefined,
                    newNotes: undefined,
                    visitNumber: item.visitId
                }));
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
                store.activeDiagnoses = transformedData;
            }
        };

        fetchActiveDiagnoses();
    }, [store.currentPatientId]);

    const activeColumns: TableWithFormColumn<any>[] = useMemo(() => [
        ...getReadOnlyColumns(),
        ...getActionColumns(store, transcriber)
    ], [store, transcriber]);

    return (
        <Observer>
            {() => {
                const isEditMode = store.currentVisitId > 0;
                // Use the data residing in the store (which we populated from API)
                const allDiagnosesForReview = store.activeDiagnoses;

                const isFirstVisit = store.visitNumber.value === "1";
                const showActiveDiagnoses = !isFirstVisit;

                if (!showActiveDiagnoses) return null;

                return (
                    <>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-1 h-6 bg-yellow-400 rounded-full" />
                                <RotateCw className="w-4 h-4 text-yellow-500" />
                                <h3 className="text-sm font-bold text-gray-700 uppercase">Review Active Diagnoses</h3>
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
                            <div className="border border-gray-300 rounded-lg bg-white shadow-sm overflow-auto min-h-[100px] max-h-[250px] relative">
                                <div className="min-w-[1600px]">
                                    <TableWithForm
                                        columns={activeColumns}
                                        data={allDiagnosesForReview}
                                        compact
                                        emptyMessage="No active diagnoses found"
                                    />
                                </div>
                            </div>
                        )}
                    </>
                );
            }}
        </Observer>
    );
}
