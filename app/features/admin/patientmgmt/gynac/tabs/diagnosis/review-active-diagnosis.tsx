
import { useState, useMemo } from "react";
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

export function ReviewActiveDiagnosis() {
    const store = usegyaneStore();
    const [isActiveDiagnosesExpanded, setIsActiveDiagnosesExpanded] = useState(true);

    const activeColumns: TableWithFormColumn<any>[] = useMemo(() => [
        ...getReadOnlyColumns(),
        ...getActionColumns(store)
    ], [store]);

    return (
        <Observer>
            {() => {
                const isEditMode = store.currentVisitId > 0;
                // Only show previously active diagnoses here, do not merge with new ones being created
                const allDiagnosesForReview = store.activeDiagnoses;

                const isFirstVisit = store.visitNumber.value === "1";
                const showActiveDiagnoses = !isFirstVisit && (allDiagnosesForReview.length > 0 || isEditMode);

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
