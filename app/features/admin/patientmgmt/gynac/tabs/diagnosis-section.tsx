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
import { formatDate } from "@/core/utils/date-fmt";
import { useTranslation } from "react-i18next";
import { gynecologyNamespace } from "@/i18n/namespaces";
import { SquareTab, SquareTabList, SquareTabTrigger, SquareTabContent } from "@/ui/components/tabs/square-tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { Plus, Trash2, Eraser, RotateCw, Activity, History, Eye, ChevronDown } from "lucide-react";
import { Button } from "@/ui/components/button/button";
import { Textarea } from "@/ui/components/textarea/textarea";
import { cn } from "@/ui/utils/cn";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select/select";
import { TableWithForm, type TableWithFormColumn } from "@/features/shared/components/datatable/table-diagonsis";
import { SearchInput } from "@/ui/components/search-input/search-input";
import { PreviousVisitsView } from "./diagnosis/previous-visits-view";
import { GynacService } from "../api/services";
import type { PreviousDiagnosisItem } from "../api/model-schema";

const MOCK_ICD: Record<string, string> = {
    "Heavy menstrual bleeding": "N92.0",
    "Fibroids": "D25",
    "Endometriosis": "N80",
    "PCOS": "E28.2",
    "Ovarian Cyst": "N83.2"
};

export function DiagnosisView() {
    const store = usegyaneStore();
    const { t } = useTranslation(gynecologyNamespace);
    const [isActiveDiagnosesExpanded, setIsActiveDiagnosesExpanded] = useState(true);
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

    const columns: TableWithFormColumn<any>[] = useMemo(() => [
        {
            id: "diagnosis",
            header: "Diagnosis Search",
            width: "30%",
            cellRender: (row) => (
                <div className="relative">
                    <Popover open={!!(row.diagnosis && !MOCK_ICD[row.diagnosis] && Object.keys(MOCK_ICD).some(k => k.toLowerCase().includes(row.diagnosis.toLowerCase())))}>
                        <PopoverTrigger asChild>
                            <div>
                                <SearchInput
                                    placeholder="Search… (e.g., PCOS)"
                                    value={row.diagnosis}
                                    onTextChanged={(val) => {
                                        store.updateDiagnosisRow(row.id, 'diagnosis', val);
                                    }}
                                    className="h-9 text-sm"
                                />
                            </div>
                        </PopoverTrigger>
                        <PopoverContent className="p-0" align="start">
                            <div className="bg-white max-h-60 overflow-y-auto w-full min-w-[300px]">
                                {Object.entries(MOCK_ICD)
                                    .filter(([name]) => name.toLowerCase().includes(row.diagnosis.toLowerCase()))
                                    .map(([name, code]) => (
                                        <div
                                            key={name}
                                            className="flex items-center gap-2 px-3 py-2 cursor-pointer hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-0"
                                            onClick={() => {
                                                store.updateDiagnosisRow(row.id, 'diagnosis', name);
                                                store.updateDiagnosisRow(row.id, 'icd', code);
                                            }}
                                        >
                                            <div className="shrink-0 w-12 h-8 bg-indigo-50 border border-indigo-100 rounded flex items-center justify-center text-[10px] font-bold text-indigo-600">
                                                {code}
                                            </div>
                                            <div className="font-medium text-sm text-gray-700">{name}</div>
                                        </div>
                                    ))}
                            </div>
                        </PopoverContent>
                    </Popover>
                </div>
            )
        },
        {
            id: "icd",
            header: "ICD",
            width: "10%",
            cellRender: (row) => (
                <div className="flex items-center gap-1.5 font-mono text-sm text-gray-600">
                    <Popover>
                        <PopoverTrigger asChild>
                            <button type="button" className="cursor-pointer hover:bg-gray-100 p-0.5 rounded">
                                <Eye className="w-3.5 h-3.5 text-gray-400" />
                            </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-3" align="start">
                            <div className="space-y-1">
                                <h4 className="font-medium text-sm text-gray-900">{row.diagnosis || "No Diagnosis Selected"}</h4>
                                <p className="text-xs text-gray-500 font-mono">ICD: {row.icd || "---"}</p>
                            </div>
                        </PopoverContent>
                    </Popover>
                    {row.icd || "---"}
                </div>
            )
        },
        {
            id: "status",
            header: "Origin",
            width: "15%",
            cellRender: (row) => (
                <div className="flex justify-center">
                    <div className="inline-flex bg-gray-100 rounded-md p-0.5">
                        <button
                            type="button"
                            onClick={() => store.updateDiagnosisRow(row.id, 'status', 'CLINICAL')}
                            className={cn(
                                "px-2 py-1 text-[10px] font-bold rounded uppercase transition-colors",
                                row.status === 'CLINICAL'
                                    ? "bg-white text-indigo-600 shadow-sm"
                                    : "text-gray-400 hover:text-gray-600"
                            )}
                        >
                            Clinical
                        </button>
                        <button
                            type="button"
                            onClick={() => store.updateDiagnosisRow(row.id, 'status', 'CONFIRMED')}
                            className={cn(
                                "px-2 py-1 text-[10px] font-bold rounded uppercase transition-colors",
                                row.status === 'CONFIRMED'
                                    ? "bg-white text-green-600 shadow-sm"
                                    : "text-gray-400 hover:text-gray-600"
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
                <Select
                    value={row.plan}
                    onValueChange={(val) => store.updateDiagnosisRow(row.id, 'plan', val)}
                >
                    <SelectTrigger className="h-9 w-full">
                        <SelectValue placeholder="Select Plan..." />
                    </SelectTrigger>
                    <SelectContent>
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
                <div className="flex items-center gap-2">
                    <Textarea
                        rows={1}
                        placeholder="Add Advice..."
                        value={row.notes}
                        onChange={(e) => store.updateDiagnosisRow(row.id, 'notes', e.target.value)}
                        className="min-h-[36px] text-xs py-1"
                    />
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-gray-400 hover:text-red-500 hover:bg-red-50 shrink-0"
                        onClick={() => store.removeDiagnosisRow(row.id)}
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            )
        }
    ], [store]);

    const activeColumns: TableWithFormColumn<any>[] = useMemo(() => [
        {
            id: "diagnosis",
            header: "Diagnosis",
            width: "25%",
            stickyLeft: true,
            cellRender: (row) => (
                <div>
                    <div className="font-medium text-gray-900">{row.diagnosis}</div>
                    <div className="text-[10px] text-gray-500 font-bold">Identified: Visit 1 ({formatDate(new Date())})</div>
                </div>
            )
        },
        {
            id: "icd",
            header: "ICD",
            width: "10%",
            cellRender: (row) => (
                <div className="flex items-center gap-1.5 font-mono text-sm text-gray-600">
                    <Popover>
                        <PopoverTrigger asChild>
                            <button type="button" className="cursor-pointer hover:bg-gray-100 p-0.5 rounded">
                                <Eye className="w-3.5 h-3.5 text-gray-400" />
                            </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-3" align="start">
                            <div className="space-y-1">
                                <h4 className="font-medium text-sm text-gray-900">{row.diagnosis}</h4>
                                <p className="text-xs text-gray-500 font-mono">ICD: {row.icd}</p>
                            </div>
                        </PopoverContent>
                    </Popover>
                    {row.icd}
                </div>
            )
        },
        {
            id: "origin",
            header: "Origin",
            width: "10%",
            cellRender: (row) => (
                <div className="flex justify-center">
                    <span className={cn(
                        "px-2 py-1 text-[10px] font-bold rounded uppercase border",
                        row.status === 'CLINICAL'
                            ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                            : "bg-green-50 text-green-700 border-green-200"
                    )}>
                        {row.status}
                    </span>
                </div>
            )
        },
        {
            id: "plan",
            header: "Treatment / Plan",
            width: "15%",
            cellRender: (row) => <div className="text-sm font-medium text-gray-700">{row.plan || "-"}</div>
        },
        {
            id: "notes",
            header: "Advice",
            width: "20%",
            cellRender: (row) => <div className="text-sm italic text-gray-500">{row.notes || "-"}</div>
        },
        {
            id: "action",
            header: "Status",
            width: "15%",
            minWidth: 130,
            cellRender: (row) => (
                <Select
                    value={row.action}
                    onValueChange={(val) => store.updateActiveDiagnosisRow(row.id, 'action', val)}
                >
                    <SelectTrigger className="h-8 w-full">
                        <SelectValue placeholder="Select Action..." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="maintain">Maintain Active</SelectItem>
                        <SelectItem value="resolved">Resolved</SelectItem>
                        <SelectItem value="ruled_out">Ruled-Out</SelectItem>
                    </SelectContent>
                </Select>
            )
        },
        {
            id: "edit_origin",
            header: "New Origin",
            width: "15%",
            minWidth: 160,
            cellRender: (row) => (
                <div className="flex justify-center">
                    <div className="inline-flex bg-gray-100 rounded-md p-0.5">
                        <button
                            type="button"
                            onClick={() => store.updateActiveDiagnosisRow(row.id, 'newStatus', 'CLINICAL')}
                            className={cn(
                                "px-2 py-1 text-[10px] font-bold rounded uppercase transition-colors",
                                row.newStatus === 'CLINICAL'
                                    ? "bg-white text-indigo-600 shadow-sm"
                                    : "text-gray-400 hover:text-gray-600"
                            )}
                        >
                            Clinical
                        </button>
                        <button
                            type="button"
                            onClick={() => store.updateActiveDiagnosisRow(row.id, 'newStatus', 'CONFIRMED')}
                            className={cn(
                                "px-2 py-1 text-[10px] font-bold rounded uppercase transition-colors",
                                row.newStatus === 'CONFIRMED'
                                    ? "bg-white text-green-600 shadow-sm"
                                    : "text-gray-400 hover:text-gray-600"
                            )}
                        >
                            Confirmed
                        </button>
                    </div>
                </div>
            )
        },
        {
            id: "edit_plan",
            header: "New Treatment / Plan",
            width: "15%",
            minWidth: 140,
            cellRender: (row) => {
                const planOptions = ["Medical", "Surgery", "Mirena", "Conservative", "Referral"];
                const currentPlan = row.newPlan || "";

                return (
                    <Select
                        value={currentPlan}
                        onValueChange={(val) => store.updateActiveDiagnosisRow(row.id, 'newPlan', val)}
                    >
                        <SelectTrigger className="h-9 w-full">
                            <SelectValue placeholder="Select Plan..." />
                        </SelectTrigger>
                        <SelectContent>
                            {planOptions.map(opt => (
                                <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                            ))}
                            {/* If current value is not in the list, add it as an option */}
                            {currentPlan && !planOptions.includes(currentPlan) && (
                                <SelectItem key={currentPlan} value={currentPlan}>{currentPlan}</SelectItem>
                            )}
                        </SelectContent>
                    </Select>
                );
            }
        },
        {
            id: "edit_notes",
            header: "New Advice",
            width: "20%",
            minWidth: 200,
            cellRender: (row) => (
                <Textarea
                    rows={1}
                    placeholder="Add Advice..."
                    value={row.newNotes || ""}
                    onChange={(e) => store.updateActiveDiagnosisRow(row.id, 'newNotes', e.target.value)}
                    className="min-h-[36px] text-xs py-1"
                />
            )
        }
    ], [store]);

    const previousColumns: TableWithFormColumn<any>[] = useMemo(() => [
        {
            id: "diagnosis",
            header: "Diagnosis",
            width: "35%",
            cellRender: (row) => (
                <div>
                    <div className="font-medium text-gray-900">{row.diagnosis}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                        {row.icd && (
                            <span className="text-[10px] font-mono text-indigo-700 bg-indigo-50 border border-indigo-100 px-1 rounded">
                                {row.icd}
                            </span>
                        )}
                        <span className="text-[10px] text-gray-500">Identified: {formatDate(new Date())}</span>
                    </div>
                </div>
            )
        },
        {
            id: "status",
            header: "Origin",
            width: "12%",
            cellRender: (row) => (
                <span className={cn(
                    "px-2 py-1 text-[10px] font-bold rounded uppercase border",
                    row.status === 'CLINICAL'
                        ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                        : "bg-green-50 text-green-700 border-green-200"
                )}>
                    {row.status}
                </span>
            )
        },
        {
            id: "action_status",
            header: "Status",
            width: "13%",
            cellRender: (row) => {
                // Determine status based on row.action or default to "Active"
                const status = row.action || "active";
                const statusConfig = {
                    maintain: { label: "Active", color: "green" },
                    active: { label: "Active", color: "green" },
                    resolved: { label: "Resolved", color: "blue" },
                    ruled_out: { label: "Ruled Out", color: "gray" }
                };
                const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.active;

                return (
                    <span className={cn(
                        "px-2 py-1 text-[10px] font-bold rounded uppercase border",
                        config.color === "green" && "bg-green-50 text-green-700 border-green-200",
                        config.color === "blue" && "bg-blue-50 text-blue-700 border-blue-200",
                        config.color === "gray" && "bg-gray-50 text-gray-700 border-gray-200"
                    )}>
                        {config.label}
                    </span>
                );
            }
        },
        {
            id: "plan",
            header: "Treatment / Plan",
            width: "15%",
            cellRender: (row) => <div className="text-sm font-medium">{row.plan}</div>
        },
        {
            id: "notes",
            header: "Advice",
            width: "18%",
            cellRender: (row) => <div className="text-sm italic text-gray-500">"{row.notes}"</div>
        },
        {
            id: "visit_date",
            header: "Visit Date",
            width: "12%",
            cellRender: () => <div className="text-sm text-gray-500">{formatDate(new Date())}</div>
        }
    ], []);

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
                        <SquareTabContent value="current" className="p-4">
                            <Observer>
                                {() => {
                                    const isEditMode = store.currentVisitId > 0;
                                    // Only show previously active diagnoses here, do not merge with new ones being created
                                    const allDiagnosesForReview = store.activeDiagnoses;

                                    const isFirstVisit = store.visitNumber.value === "1";
                                    const showActiveDiagnoses = !isFirstVisit && (allDiagnosesForReview.length > 0 || isEditMode);

                                    return (
                                        <div className="space-y-4">
                                            {showActiveDiagnoses && (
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
                                            )}

                                            {/* Only show New Diagnoses Capture section in add mode */}
                                            {isEditMode && (
                                                <>
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-1 h-6 bg-primary rounded-full" />
                                                            <Plus className="w-3.5 h-3.5 text-blue-700 stroke-[3px]" />
                                                            <h3 className="text-sm font-bold text-gray-700 uppercase">
                                                                {t("management.diagnosis.new_capture", "New Diagnoses Capture")}
                                                                <span className="ml-2 text-gray-500">({store.diagnosisRows.length})</span>
                                                            </h3>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <Button
                                                                type="button"
                                                                variant="destructive"
                                                                size="sm"
                                                                onClick={() => store.clearAllDiagnoses()}
                                                            >
                                                                <Eraser className="w-4 h-4 mr-1" />
                                                                {t("common.clear_all", "Clear All")}
                                                            </Button>
                                                            <CreateButton
                                                                type="button"
                                                                size="sm"
                                                                onClick={() => {
                                                                    const rows = store.diagnosisRows;
                                                                    if (rows.length > 0 && !rows[rows.length - 1].diagnosis) {
                                                                        toast.error("Please fill the diagnosis search before adding a new row.");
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
                                                </>
                                            )}
                                        </div>
                                    );
                                }}
                            </Observer>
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
