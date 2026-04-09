
import { useMemo, useState, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { runInAction } from "mobx";
import { Plus, Eraser, Trash2, Eye, Stethoscope } from "lucide-react";
import { Button } from "@/ui/components/button/button";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { gynecologyNamespace } from "@/i18n/namespaces";
import { cn } from "@/ui/utils/cn";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { TableWithForm, type TableWithFormColumn } from "@/features/shared/components/datatable/table-diagonsis";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select/select";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { usegyaneStore } from "../../../gynaecological-visit-form/context";
import type { DiagnosisCondition } from "../../../../api/models/gynac-models/diagnosis-search-schema";
import { DiagnosisSearchCell } from "../search/diagnosis-search-cell";
import { TableModalProvider } from "@/features/shared/components/datatable/tablemodal";
import { logger } from "@/core/utils/logger";
import { DiagnosisService } from "@/features/admin/patientmgmt/api/services/gynac-services/diagnosis-service";
import { MAX_500, MAX_70 } from "@/domain/common/const/textarea-const";
import { errorToast, successToast, validationErrorToast } from "@/ui/components/toast";
import { DeleteConfirmationDialog } from '@/ui/components/alert-dialog/delete-confirmation-dialog';


export function CurrentDiagnosis() {
    const store = usegyaneStore();
    const { t } = useTranslation(gynecologyNamespace);
    const CLEAR_VALUE = "__CLEAR_SELECTION__";
    const [deleteWarningRow, setDeleteWarningRow] = useState<any>(null);

    const columns: TableWithFormColumn<any>[] = useMemo(() => [
        {
            id: "diagnosis",
            header: "Diagnosis ",
            width: "30%",
            cellRender: (row) => (
                <DiagnosisSearchCell
                    value={row.diagnosis}
                    conditions={store.diagnosisStore.conditions}
                    error={row.error}
                    onUpdate={(val) => {
                        store.updateDiagnosisRow(row.id, 'diagnosis', val);
                        store.updateDiagnosisRow(row.id, 'diagnosisName', val);
                        // Dynamic ID mapping: check if the typed name matches a known condition
                        const match = store.diagnosisStore.conditions.find(c => c.conditionName.toLowerCase() === val.toLowerCase().trim());
                        if (match) {
                            store.updateDiagnosisRow(row.id, 'diagCode', match.conditionId);
                        } else {
                            store.updateDiagnosisRow(row.id, 'diagCode', 0);
                        }
                    }}
                    onSelect={(c) => {
                        store.updateDiagnosisRow(row.id, 'diagnosis', c.conditionName);
                        store.updateDiagnosisRow(row.id, 'diagnosisName', c.conditionName);
                        store.updateDiagnosisRow(row.id, 'diagCode', c.conditionId);
                    }}
                />
            )
        },
        // {
        //     id: "icd",
        //     header: "ICD",
        //     width: "10%",
        //     cellRender: (row) => (
        //         <div className="flex items-center gap-1.5 font-mono text-sm text-gray-600">
        //             <Popover>
        //                 <PopoverTrigger asChild>
        //                     <button type="button" className="cursor-pointer hover:bg-gray-100 p-0.5 rounded">
        //                         <Eye className="w-3.5 h-3.5 text-gray-400" />
        //                     </button>
        //                 </PopoverTrigger>
        //                 <PopoverContent className="w-auto p-3" align="start">
        //                     <div className="space-y-1">
        //                         <h4 className="font-medium text-sm text-gray-900">{row.diagnosis || "No Diagnosis Selected"}</h4>
        //                         <p className="text-xs text-gray-500 font-mono">ICD: {row.icd || "---"}</p>
        //                     </div>
        //                 </PopoverContent>
        //             </Popover>
        //             {row.icd || "---"}
        //         </div>
        //     )
        // },
        {
            id: "status",
            header: "Origin",
            width: "15%",
            cellRender: (row) => (
                <div className="flex justify-center">
                    <div className="inline-flex bg-gray-100 rounded-md p-0.5">
                        <button
                            type="button"
                            onClick={() => store.updateDiagnosisRow(row.id, 'status', row.status === 'CLINICAL' ? '' : 'CLINICAL')}
                            className={cn(
                                "px-2 py-1 text-[10px] font-bold rounded uppercase transition-colors",
                                row.status === 'CLINICAL'
                                    ? "bg-white text-indigo-600 shadow-sm"
                                    : " hover:text-gray-600"
                            )}
                        >
                            Clinical
                        </button>
                        <button
                            type="button"
                            onClick={() => store.updateDiagnosisRow(row.id, 'status', row.status === 'CONFIRMED' ? '' : 'CONFIRMED')}
                            className={cn(
                                "px-2 py-1 text-[10px] font-bold rounded uppercase transition-colors",
                                row.status === 'CONFIRMED'
                                    ? "bg-white text-green-600 shadow-sm"
                                    : " hover:text-gray-600"
                            )}
                        >
                            Confirmed
                        </button>
                    </div>
                </div>
            )
        },
        {
            id: "plan",
            header: "Treatment / Plan",
            width: "20%",
            cellRender: (row) => (
                // Plan select in CurrentDiagnosis & getActionColumns
                <Select
                    value={row.plan || CLEAR_VALUE}
                    onValueChange={(val) =>
                        store.updateDiagnosisRow(row.id, 'plan', val === CLEAR_VALUE ? "" : val)
                    }
                >
                    <SelectTrigger className="h-9 w-full">
                        <SelectValue placeholder="Select Plan..." />
                    </SelectTrigger>
                    <SelectContent>
                        {/* Deselect — mirrors SelectFormField's clearable pattern */}
                        <SelectItem value={CLEAR_VALUE} className="text-(--input-placeholder-color)">
                            Select Plan...
                        </SelectItem>
                        {["Medical", "Surgery", "Mirena", "Conservative", "Referral"].map(opt => (
                            <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            )
        },
        {
            id: "notes",
            header: "Advice",
            // width: "25%", // remaining
            cellRender: (row) => (
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                        <TextareaFormField
                            rows={1}
                            placeholder="Add Advice..."
                            field={row.notes}
                            label=""
                            className={cn(
                                "min-h-[36px] text-xs py-1"
                            )}
                            maxLength={MAX_500}
                            showCharacterCount={true}
                        />
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-gray-400 hover:text-red-500 hover:bg-red-50 shrink-0"
                            onClick={() => setDeleteWarningRow(row)}
                        >
                            <Trash2 className="w-4 h-4" />
                        </Button>
                    </div>
                </div>
            )
        }
    ], [store, store.diagnosisStore.conditions]);

    return (
        <Observer>
            {() => {
                const isEditMode = store.currentVisitId > 0;
                if (!isEditMode) return null;

                return (
                    <>
                        <div className="flex items-center justify-between py-2">
                            <div className="flex items-center gap-3">
                                <div className="w-1.5 h-8 bg-blue-600 rounded-full shadow-[0px_0px_8px_rgba(37,99,235,0.4)]" />
                                <div className="flex flex-col">
                                    <div className="flex items-center gap-2">
                                        <div className="p-1 bg-blue-100 rounded-lg">
                                            <Stethoscope className="w-3.5 h-3.5 text-blue-600" />
                                        </div>
                                        <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">
                                            {t("management.diagnosis.new_capture", "New Diagnosis Capture")}
                                        </h3>
                                        <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-bold rounded-full border border-blue-100">
                                            {store.diagnosisRows.length}
                                        </span>
                                    </div>
                                    <span className="text-[10px] text-slate-400 font-medium uppercase tracking-widest leading-none">
                                        Entry Panel for Current Diagnosis
                                    </span>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                {store.diagnosisRows.length > 0 && (
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => store.clearAllDiagnoses()}
                                    >
                                        <Eraser className="w-4 h-4 mr-1" />
                                        {t("common.clear_all", "Clear All")}
                                    </Button>
                                )}
                                <CreateButton
                                    type="button"
                                    size="sm"
                                    onClick={() => {
                                        const rows = store.diagnosisRows;
                                        if (rows.length > 0 && !rows[rows.length - 1].diagnosis) {
                                            runInAction(() => {
                                                rows[rows.length - 1].error = t("validation.diagnosis.required");
                                            });
                                            validationErrorToast([t("validation.diagnosis.missing_in_capture")]);
                                            return;
                                        }
                                        store.addDiagnosisRow();
                                    }}
                                    text={t("common.new_row", "New Row")}
                                />
                            </div>
                        </div>

                        <div className="border border-gray-300 rounded-lg bg-white shadow-sm overflow-hidden overflow-y-auto max-h-[250px]">

                            <TableWithForm
                                columns={columns}
                                data={store.diagnosisRows}
                                compact
                            />

                        </div>

                        {deleteWarningRow && (
                            <DeleteConfirmationDialog
                                open={Boolean(deleteWarningRow)}
                                onOpenChange={(open) => {
                                    if (!open) setDeleteWarningRow(null);
                                }}
                                itemName={deleteWarningRow.diagnosis || "diagnosis"}
                                confirmLabel="Delete"
                                cancelLabel="Cancel"
                                onConfirm={async () => {
                                    const r = deleteWarningRow;
                                    setDeleteWarningRow(null);
                                    const result = await store.removeDiagnosisRowAsync(r.id);
                                    if (result?.success === false) {
                                        errorToast("Failed to delete diagnosis from database.");
                                    } else if (r.visitDiagnosisId) {
                                        successToast("Diagnosis deleted successfully.");
                                    }
                                }}
                            />
                        )}
                    </>
                );
            }}
        </Observer>
    );
}
