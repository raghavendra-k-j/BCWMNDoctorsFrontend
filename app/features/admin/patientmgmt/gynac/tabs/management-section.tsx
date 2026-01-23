import React from "react";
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
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { Field, FieldLabel } from "@/ui/components/field/field";
import { formatDate } from "@/core/utils/date-fmt";
import { PrescriptionSection } from "../presciption/prescription-section";
import { FollowUpOption } from "@/domain/common/models/gyanerecord";
import { useTranslation } from "react-i18next";
import { gynecologyNamespace } from "@/i18n/namespaces";
import { SquareTab, SquareTabList, SquareTabTrigger, SquareTabContent } from "@/ui/components/tabs/square-tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { Plus, Trash2, Eraser, RotateCw, Activity, History, Eye } from "lucide-react";
import { Button } from "@/ui/components/button/button";
import { Input } from "@/ui/components/input/input";
import { Textarea } from "@/ui/components/textarea/textarea";
import { cn } from "@/ui/utils/cn";
import { runInAction } from "mobx";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select/select";
import { TableWithForm, type TableWithFormColumn } from "@/features/shared/components/datatable/table-with-form";

const MOCK_ICD: Record<string, string> = {
    "Heavy menstrual bleeding": "N92.0",
    "Fibroids": "D25",
    "Endometriosis": "N80",
    "PCOS": "E28.2",
    "Ovarian Cyst": "N83.2"
};

// Section: Investigations and Prescription
export function InvestigationsView() {
    const store = usegyaneStore();
    const { t } = useTranslation(gynecologyNamespace);

    return (
        <FormCard>
            <FormCardSection>
                <FormSectionHeader>
                    <FormSectionTitle>{t("management.investigations.title")}</FormSectionTitle>
                </FormSectionHeader>
                <FormSectionContent className="p-4">
                    <div className="grid grid-cols-12 gap-6">
                        <TextareaFormField
                            id="input-lab-test"
                            className="col-span-12 md:col-span-4"
                            label={t("management.lab.test")}
                            field={store.labTest}
                            placeholder="Enter lab tests ordered"
                        />
                        <TextareaFormField
                            id="input-scans"
                            className="col-span-12 md:col-span-4"
                            label={t("management.scans")}
                            field={store.scans}
                            placeholder="Enter scans ordered"
                        />
                        <TextareaFormField
                            id="input-advice"
                            className="col-span-12 md:col-span-4"
                            label={t("management.advice")}
                            field={store.advice}
                            placeholder="Enter advice"
                        />
                    </div>
                </FormSectionContent>
            </FormCardSection>
        </FormCard>
    );
}

// Section: Follow-up Details
export function FollowUpView() {
    const store = usegyaneStore();
    const { t } = useTranslation(gynecologyNamespace);

    return (
        <FormCard>
            <FormCardSection>
                <FormSectionHeader>
                    <FormSectionTitle>{t("management.followup.title")}</FormSectionTitle>
                </FormSectionHeader>
                <FormSectionContent className="p-6">
                    <div className="space-y-6">
                        {/* Row 1: Follow-up Option Buttons */}
                        <div>
                            <div className="text-sm font-semibold  mb-4">{t("management.followup.option")}</div>
                            <Observer>
                                {() => (
                                    <div className="flex gap-3 flex-wrap">
                                        {FollowUpOption.values.map((option) => (
                                            <button
                                                key={option.value}
                                                type="button"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    store.followUpOption.set(option.value);
                                                }}
                                                className={`px-4 py-2 rounded border transition-all ${store.followUpOption.value === option.value
                                                    ? "bg-green-600 text-white border-green-600 font-semibold"
                                                    : "bg-white  border-gray-300 hover:border-gray-400"
                                                    }`}
                                            >
                                                {option.label}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </Observer>
                        </div>

                        {/* Row 2: Days/Weeks Input + Follow-up Date Display OR Specific Date */}
                        <Observer>
                            {() => {
                                if (store.followUpOption.value === "days" || store.followUpOption.value === "weeks") {
                                    return (
                                        <div className="grid grid-cols-12 gap-6">
                                            <TextFormField
                                                id="input-number-of-days"
                                                className="col-span-12 md:col-span-6"
                                                label={t("management.followup.days.number")}
                                                type="number"
                                                field={store.numberOfDays}
                                                placeholder={`Enter ${store.followUpOption.value === "days" ? "days" : "weeks"}`}
                                            />
                                            <Field className="col-span-12 md:col-span-6 gap-1">
                                                <FieldLabel htmlFor="follow-up-date-display">{t("management.followup.date")}</FieldLabel>
                                                <Observer>
                                                    {() => {
                                                        const followUpDate = store.followUpDate.value;
                                                        const dateStr = followUpDate
                                                            ? formatDate(followUpDate)
                                                            : "-";
                                                        return (
                                                            <div className="block w-full rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800 font-medium min-h-[2.5rem] flex items-center">
                                                                {dateStr}
                                                            </div>
                                                        );
                                                    }}
                                                </Observer>
                                            </Field>
                                        </div>
                                    );
                                } else if (store.followUpOption.value === "specificDate") {
                                    return (
                                        <div className="grid grid-cols-12 gap-6">
                                            <DateFormField
                                                id="input-follow-up-date"
                                                className="col-span-12 md:col-span-6"
                                                label={t("management.followup.date")}
                                                field={store.followUpDate}
                                                placeholder="Select date"
                                            />
                                        </div>
                                    );
                                }
                                return null;
                            }}
                        </Observer>

                        {/* Row 3: Instructions for Next Visit */}
                        <Observer>
                            {() => {
                                if (store.followUpOption.value !== "none") {
                                    return (
                                        <TextareaFormField
                                            id="input-instructions-next-visit"
                                            className="col-span-12"
                                            label={t("management.instructions")}
                                            field={store.instructionsForNextVisit}
                                            placeholder="Any special instructions for the next visit..."
                                        />
                                    );
                                }
                                return null;
                            }}
                        </Observer>
                    </div>
                </FormSectionContent>
            </FormCardSection>
        </FormCard>
    );
}

import { SearchInput } from "@/ui/components/search-input/search-input";

// Section: Diagnosis Management
export function DiagnosisView() {
    const store = usegyaneStore();
    const { t } = useTranslation(gynecologyNamespace);

    const columns: TableWithFormColumn<any>[] = [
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
                    <Eye className="w-3.5 h-3.5 text-gray-400" />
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
                                    ? "bg-white text-indigo-600 shadow-sm"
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
            header: "Notes",
            // width: "25%", // remaining
            cellRender: (row) => (
                <div className="flex items-center gap-2">
                    <Textarea
                        rows={1}
                        placeholder="Add notes..."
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
    ];

    const activeColumns: TableWithFormColumn<any>[] = [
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
                    <Eye className="w-3.5 h-3.5 text-gray-400" />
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
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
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
            header: "Notes",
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
            header: "Edit Origin",
            width: "15%",
            minWidth: 160,
            cellRender: (row) => (
                <div className="flex justify-center">
                    <div className="inline-flex bg-gray-100 rounded-md p-0.5">
                        <button
                            type="button"
                            onClick={() => store.updateActiveDiagnosisRow(row.id, 'status', 'CLINICAL')}
                            className={cn(
                                "px-2 py-1 text-[10px] font-bold rounded uppercase transition-colors",
                                row.status === 'CLINICAL'
                                    ? "bg-white text-indigo-600 shadow-sm"
                                    : "text-gray-400 hover:text-gray-600 wait"
                            )}
                        >
                            Clinical
                        </button>
                        <button
                            type="button"
                            onClick={() => store.updateActiveDiagnosisRow(row.id, 'status', 'CONFIRMED')}
                            className={cn(
                                "px-2 py-1 text-[10px] font-bold rounded uppercase transition-colors",
                                row.status === 'CONFIRMED'
                                    ? "bg-white text-emerald-600 shadow-sm"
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
            header: "Edit Treatment / Plan",
            width: "15%",
            minWidth: 140,
            cellRender: (row) => {
                const planOptions = ["Medical", "Surgery", "Mirena", "Conservative", "Referral"];
                const currentPlan = row.plan || "";

                return (
                    <Select
                        value={currentPlan}
                        onValueChange={(val) => store.updateActiveDiagnosisRow(row.id, 'plan', val)}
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
            header: "Edit Notes",
            width: "20%",
            minWidth: 200,
            cellRender: (row) => (
                <Textarea
                    rows={1}
                    placeholder="Add notes..."
                    value={row.notes || ""}
                    onChange={(e) => store.updateActiveDiagnosisRow(row.id, 'notes', e.target.value)}
                    className="min-h-[36px] text-xs py-1"
                />
            )
        }
    ];

    // Read-only columns for showing new diagnoses in Review Active Diagnoses section (edit mode)
    const readOnlyActiveColumns: TableWithFormColumn<any>[] = [
        {
            id: "diagnosis",
            header: "Diagnosis",
            width: "25%",
            cellRender: (row) => (
                <div>
                    <div className="font-medium text-gray-900">{row.diagnosis}</div>
                    <div className="text-[10px] text-gray-500 font-bold">New in this visit</div>
                </div>
            )
        },
        {
            id: "icd",
            header: "ICD",
            width: "10%",
            cellRender: (row) => <div className="font-mono text-sm text-gray-600">{row.icd || "---"}</div>
        },
        {
            id: "origin",
            header: "Origin",
            width: "15%",
            cellRender: (row) => (
                <div className="flex justify-center">
                    <span className={cn(
                        "px-2 py-1 text-[10px] font-bold rounded uppercase border",
                        row.status === 'CLINICAL'
                            ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                    )}>
                        {row.status}
                    </span>
                </div>
            )
        },
        {
            id: "plan",
            header: "Treatment / Plan",
            width: "20%",
            cellRender: (row) => <div className="text-sm font-medium text-gray-700">{row.plan || "-"}</div>
        },
        {
            id: "notes",
            header: "Notes",
            width: "30%",
            cellRender: (row) => <div className="text-sm italic text-gray-500">{row.notes || "-"}</div>
        }
    ];

    const previousColumns: TableWithFormColumn<any>[] = [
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
            width: "15%",
            cellRender: (row) => (
                <span className="px-2 py-1 text-[10px] font-bold rounded border uppercase text-gray-600 bg-white border-gray-200">
                    {row.status}
                </span>
            )
        },
        {
            id: "plan",
            header: "Treatment / Plan",
            width: "20%",
            cellRender: (row) => <div className="text-sm font-medium">{row.plan}</div>
        },
        {
            id: "notes",
            header: "Notes",
            width: "20%",
            cellRender: (row) => <div className="text-sm italic text-gray-500">"{row.notes}"</div>
        },
        {
            id: "visit_date",
            header: "Visit Date",
            width: "10%",
            cellRender: () => <div className="text-sm text-gray-500">{formatDate(new Date())}</div>
        }
    ];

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
                                <Observer>
                                    {() => <span className="ml-1">({store.previousDiagnoses.length})</span>}
                                </Observer>
                            </SquareTabTrigger>
                        </SquareTabList>
                        <SquareTabContent value="current" className="p-4">
                            <Observer>
                                {() => {
                                    const isEditMode = store.currentVisitId > 0;
                                    // In edit mode, combine activeDiagnoses (from API) with diagnosisRows (new ones)
                                    const allDiagnosesForReview = isEditMode
                                        ? [...store.activeDiagnoses, ...store.diagnosisRows]
                                        : store.activeDiagnoses;

                                    return (
                                        <div className="space-y-4">
                                            {(allDiagnosesForReview.length > 0 || isEditMode) && (
                                                <>
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-1 h-6 bg-yellow-400 rounded-full" />
                                                        <RotateCw className="w-4 h-4 text-yellow-500" />
                                                        <h3 className="text-sm font-bold text-gray-700 uppercase">Review Active Diagnoses</h3>
                                                    </div>
                                                    <div className="border border-gray-300 rounded-lg bg-white shadow-sm overflow-auto min-h-[100px] max-h-[250px]">
                                                        <div className="min-w-[1600px]">
                                                            <TableWithForm
                                                                columns={activeColumns}
                                                                data={allDiagnosesForReview}
                                                                compact
                                                            />
                                                        </div>
                                                    </div>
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
                                                            {/* <SaveButton
                                                                type="button"
                                                                size="sm"
                                                                text={t("common.save", "Save")}
                                                                onClick={() => store.saveDiagnoses()}
                                                            /> */}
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
                        <SquareTabContent value="previous" className="p-4">
                            <Observer>
                                {() => (
                                    <div className="border border-gray-300 rounded-lg bg-white shadow-sm overflow-visible">
                                        <TableWithForm
                                            columns={previousColumns}
                                            data={store.previousDiagnoses}
                                            compact
                                        />
                                    </div>
                                )}
                            </Observer>
                        </SquareTabContent>
                    </SquareTab>
                </FormSectionContent>
            </FormCardSection>
        </FormCard>
    );
}

export function ManagementSection() {
    const store = usegyaneStore();
    return (
        <div className="space-y-6">
            <DiagnosisView />
            <InvestigationsView />
            <PrescriptionSection store={store.prescriptionStore} />
            <FollowUpView />
        </div>
    );
}
