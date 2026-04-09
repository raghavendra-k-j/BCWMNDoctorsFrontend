import React from "react";
import type { ConsultationRecord } from "@/features/admin/patientmgmt/consultationform/model";
import { FormCardSection, FormSectionHeader, FormSectionTitle, FormSectionContent } from "@/features/shared/components/card/form-card";
import { DataTable, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty } from "@/features/shared/components/datatable/components";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import { TableModalProvider, TruncatedCell } from "@/features/shared/components/datatable/tablemodal";

export function PrescriptionsView({ consultation, t }: { consultation: ConsultationRecord, t: any }) {
    const hasPrescriptions = consultation.prescriptions && consultation.prescriptions.length > 0;

    // Prepare data with index
    const data = hasPrescriptions
        ? consultation.prescriptions.map((p, i) => ({ ...p, index: i }))
        : [];
    type PrescriptionWithIndex = typeof data[0];

    const columns: ColumnDef<PrescriptionWithIndex>[] = [
        {
            id: "index",
            headerRenderFn: () => "No.",
            cellRenderFn: (row) => row.index + 1,
        },
        {
            id: "medName",
            headerRenderFn: () => t("medicine.name"),
            cellRenderFn: (row) => (
                <div className="text-left">
                    <TruncatedCell
                        text={row.medName}
                        maxLength={25}
                        title={t("medicine.name")}
                    />
                </div>
            ),
            width: { kind: "flex", min: 150 }
        },
        {
            id: "dose",
            headerRenderFn: () => t("dose"),
            cellRenderFn: (row) => <span className="text-xs sm:text-sm">{row.dose || "-"}</span>,
            width: { kind: "flex", min: 100 }
        },
        {
            id: "medIntakeTiming",
            headerRenderFn: () => t("medication.timing"),
            cellRenderFn: (row) => (
                <span className="text-xs sm:text-sm">
                    {row.medIntakeTiming
                        ? row.medIntakeTiming.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')
                        : "-"}
                </span>
            ),
            width: { kind: "flex", min: 150 }
        },
        {
            id: "frequency",
            headerRenderFn: () => t("frequency"),
            cellRenderFn: (row) => <span className="text-xs sm:text-sm">{row.frequency || "-"}</span>,
            width: { kind: "flex", min: 100 }
        },
        {
            id: "duration",
            headerRenderFn: () => t("duration"),
            cellRenderFn: (row) => <span className="text-xs sm:text-sm">{row.duration || "-"}</span>,
            width: { kind: "flex", min: 100 }
        },
        {
            id: "instructions",
            headerRenderFn: () => t("instructions"),
            cellRenderFn: (row) => (
                <div className="text-left">
                    {row.instructions ? (
                        <TruncatedCell
                            text={row.instructions}
                            maxLength={30}
                            title={t("instructions")}
                        />
                    ) : (
                        <span>-</span>
                    )}
                </div>
            ), width: { kind: "flex", min: 200 }
        }
    ];

    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle >
                    {t("prescriptions")} {hasPrescriptions && `(${consultation.prescriptions.length})`}
                </FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="p-2 sm:p-4">
                <div className="overflow-x-auto -mx-2 sm:mx-0">
                    <DataTableContainer>
                        {/* Desktop View */}
                        <div className="hidden sm:block">
                            <TableModalProvider>
                                <DataTable
                                    columns={columns}
                                    isInit={() => false}
                                    isLoading={() => false}
                                    isError={() => false}
                                    isLoaded={() => true}
                                    getError={() => new Error(t("unknownError"))}
                                    getData={() => data}
                                    errorRenderFn={() => null}
                                    emptyRenderFn={() => (
                                        <DataTableEmpty description={t("noRecords")} />
                                    )}
                                />
                            </TableModalProvider>
                        </div>

                        {/* Mobile View */}
                        <div className="block sm:hidden space-y-4 px-2">
                            {hasPrescriptions ? (
                                data.map((prescription) => (
                                    <div key={prescription.index} className="bg-white border rounded-lg p-4 shadow-sm">
                                        <div className="flex justify-between items-start border-b pb-2">
                                            < div className="flex items-start gap-2 pb-2 min-w-0" >
                                                <h4 className="font-semibold text-base text-primary leading-snug whitespace-normal break-words min-w-0 flex-1">
                                                    {prescription.medName}
                                                </h4>
                                            </div>
                                            <span className="text-xs font-medium bg-slate-100 text-slate-600 px-2 py-1 rounded">
                                                #{prescription.index + 1}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                                            <div>
                                                <span className="text-slate-500 text-xs block mb-1">{t("dose")}</span>

                                                <span className="font-medium text-slate-900 leading-snug whitespace-normal break-words min-w-0 flex-1">{prescription.dose || "-"}</span>
                                            </div>
                                            <div>
                                                <span className="text-slate-500 text-xs block mb-1">{t("frequency")}</span>
                                                <span className="font-medium text-slate-900">{prescription.frequency || "-"}</span>
                                            </div>
                                            <div>
                                                <span className="text-slate-500 text-xs block mb-1">{t("duration")}</span>
                                                <span className="font-medium text-slate-900">{prescription.duration || "-"}</span>
                                            </div>
                                            <div>
                                                <span className="text-slate-500 text-xs block mb-1">{t("medicationTiming")}</span>
                                                <span className="font-medium text-slate-900">
                                                    {prescription.medIntakeTiming
                                                        ? prescription.medIntakeTiming.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')
                                                        : "-"}
                                                </span>
                                            </div>
                                        </div>

                                        {prescription.instructions && (
                                            <div className="pt-2 border-t mt-1">
                                                <span className="text-slate-500 text-xs block mb-1">{t("instructions")}</span>
                                                <p className="text-sm text-slate-700 bg-slate-50 p-2 rounded border border-slate-100">
                                                    {prescription.instructions}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <DataTableEmpty description={t("noRecords")} />
                            )}
                        </div>
                    </DataTableContainer >
                </div >
            </FormSectionContent >
        </FormCardSection >
    );
}
