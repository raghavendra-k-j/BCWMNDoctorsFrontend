
import { useState, useMemo, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { RotateCw, ChevronDown, Activity } from "lucide-react";
import { Button } from "@/ui/components/button/button";
import { cn } from "@/ui/utils/cn";
import { TableWithForm, type TableWithFormColumn } from "@/features/shared/components/datatable/doubleheaderwithexpand-collpase";
import { usegyaneStore } from "../../../gynaecological-visit-form/context";
import { getActionColumns } from "./review-active-diagnosis-actions";
import { getReadOnlyColumns } from "./read-only-review-active";
import { TableModalProvider } from "@/features/shared/components/datatable/tablemodal";
import { logger } from "@/core/utils/logger";
import { GynacService } from "@/features/admin/patientmgmt/api/services/gynac-services/services";
import { FieldState } from "@/ui/forms/field-state";

export function ReviewActiveDiagnosis() {
    const store = usegyaneStore();
    const [isActiveDiagnosesExpanded, setIsActiveDiagnosesExpanded] = useState(true);
    const [isLoading, setIsLoading] = useState(true);
    // Existing Diagnosis Info (left table) always comes from getActiveDiagnosis API in both Add/Edit.
    const [existingInfoMap, setExistingInfoMap] = useState<Map<number, any>>(new Map());

    // Fetch active diagnoses
    useEffect(() => {
        const fetchActiveDiagnoses = async () => {
            if (!store.currentPatientId) {
                setIsLoading(false);
                return;
            }

            setIsLoading(true);
            try {
                const result = await GynacService.getActiveDiagnosis(store.currentPatientId, store.currentVisitId);
                if (result.isData()) {
                    logger.debug("ReviewActiveDiagnosis: getActiveDiagnosis result", {
                        patientId: store.currentPatientId,
                        visitId: store.currentVisitId,
                        count: result.data?.length ?? 0,
                        sample: result.data?.[0]
                    });
                    if (!result.data || result.data.length === 0) {
                        setExistingInfoMap(new Map());
                        return;
                    }

                    // Transform API data to table format
                    const transformedData = result.data.map((item: any) => {
                        const diagnosisInitialStatus = item.diagnosisInitialStatus as 'CLINICAL' | 'CONFIRMED' | undefined;

                        return {
                            visitDiagnosisId: item.visitDiagnosisId,
                            diagCode: item.diagCode || 0,
                            diagnosis: item.diagnosisName || item.icdCode || "Unknown Diagnosis",
                            diagnosisName: item.diagnosisName || item.icdCode || "",
                            icd: item.icdCode || "",
                            status: diagnosisInitialStatus || null,
                            plan: item.diagnosisTreatment || "",
                            notes: item.notes || "",
                            visitNumber: item.visitId
                        };
                    });

                    const map = new Map<number, any>();
                    transformedData.forEach((row: any) => {
                        if (row.visitDiagnosisId) map.set(row.visitDiagnosisId, row);
                    });
                    setExistingInfoMap(map);
                }
            } catch (error) {
                logger.error("Failed to fetch active diagnoses", error);
            } finally {
                setIsLoading(false);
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
                // Base rows that drive Update Review + payload.
                // In Add: comes from loadActiveDiagnoses.
                // In Edit: comes from visit-details diagnosisFollowupEntityList.
                const baseRows = store.activeDiagnoses;

                // Overlay ONLY the Existing Diagnosis Info fields from getActiveDiagnosis.
                const allDiagnosesForReview = baseRows.map((row: any) => {
                    const visitDiagnosisId =
                        row.visitDiagnosisId ||
                        store.diagnosisStore.activeDiagnosisVisitIds.get(row.id) ||
                        null;

                    if (!visitDiagnosisId) return row;
                    const existing = existingInfoMap.get(visitDiagnosisId);
                    if (!existing) return row;

                    const mergedRow = { ...row };
                    if (existing.diagnosis) mergedRow.diagnosis = existing.diagnosis;
                    if (existing.diagnosisName) mergedRow.diagnosisName = existing.diagnosisName;
                    if (existing.icd) mergedRow.icd = existing.icd;
                    if (existing.status) mergedRow.status = existing.status;
                    if (existing.plan) mergedRow.plan = existing.plan;
                    
                    if (existing.notes && mergedRow.notes instanceof FieldState) {
                        mergedRow.notes.set(existing.notes);
                    } else if (existing.notes) {
                        mergedRow.notes = existing.notes;
                    }
                    
                    if (existing.visitNumber) mergedRow.visitNumber = existing.visitNumber;

                    return mergedRow;
                });

                if (isLoading) return null;
                if (!allDiagnosesForReview || allDiagnosesForReview.length === 0) return null;
                if (!store.isEdit && existingInfoMap.size === 0) return null;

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
                                            Review Active Diagnosis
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
                                {/* <ChevronDown className={cn("w-4 h-4 transition-transform", isActiveDiagnosesExpanded ? "" : "rotate-180")} /> */}
                            </Button>
                        </div>
                        {isActiveDiagnosesExpanded && (
                            <TableModalProvider>
                                <TableWithForm
                                    columns={activeColumns}
                                    topHeaderGroups={[
                                        { id: "info", title: "Existing Diagnosis Info", colSpan: 4, maximizable: true },
                                        { id: "review", title: "Update Review", colSpan: 4, className: "border-l-2 border-slate-300 bg-gray-200", maximizable: true }
                                    ]}
                                    data={allDiagnosesForReview}
                                    compact
                                    maxHeight="250px"
                                    className="border border-gray-300 rounded-lg bg-white shadow-sm"
                                />
                            </TableModalProvider>
                        )}
                    </>
                );
            }}
        </Observer>
    );
}
