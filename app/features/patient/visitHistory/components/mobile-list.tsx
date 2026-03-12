import React from "react";
import { Eye, Printer } from "lucide-react";
import { Observer, observer } from "mobx-react-lite";
import { PatientConsultationStore } from "../store";
import type { ConsultationRecord } from "@/features/admin/patientmgmt/consultationform/model";
import { formatDate } from "@/core/utils/date-fmt";
import { Button } from "@/ui/components/button";
import { DataTableEmpty } from "@/features/shared/components/datatable/components";
import { useSessionStore } from "@/features/session/context";
import { Checkbox } from "@/ui/components/checkbox";

export const ConsultationMobileList = observer(function ConsultationMobileList({
    store,
    t,
    onViewDetail
}: {
    store: PatientConsultationStore;
    t: any;
    onViewDetail: (id: number) => void;
}) {
    const sessionStore = useSessionStore();

    const handlePrint = (id: number) => {
        store.printConsultation(id, sessionStore.patientUser.fullName);
    };

    const allSelected = store.consultations.length > 0 && store.consultations.every((c) => store.selectedItems.has(c.visitId));

    return (
        <div className="h-full flex flex-col">
            <div className="bg-slate-50 border-b border-slate-200 px-4 py-3 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                    <Checkbox
                        checked={allSelected}
                        onCheckedChange={(checked) => {
                            if (checked) store.selectAllItems();
                            else store.clearSelection();
                        }}
                        id="select-all-mobile"
                    />
                    <label htmlFor="select-all-mobile" className="text-sm font-semibold text-slate-700">
                        {t("selectAll") || "Select All"}
                    </label>
                </div>
                {store.selectedItems.size > 0 && (
                    <span className="text-xs font-medium text-blue-600">
                        {store.selectedItems.size} selected
                    </span>
                )}
            </div>

            <div className="overflow-y-auto flex-1 p-2">
                {store.loadState.isLoading ? (
                    <div className="flex justify-center items-center h-32">
                        <p className="text-slate-500">{t("loading")}</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {store.consultations.map((record) => (
                            <ConsultationMobileCard
                                key={record.visitId}
                                record={record}
                                t={t}
                                onViewDetail={onViewDetail}
                                onPrint={handlePrint}
                                isSelected={store.selectedItems.has(record.visitId)}
                                onToggle={() => store.toggleItemSelection(record.visitId)}
                            />
                        ))}

                        {store.consultations.length === 0 && (
                            <DataTableEmpty description={t("noRecords")} />
                        )}
                    </div>
                )}
            </div>
        </div>
    );
});

function ConsultationMobileCard({
    record,
    t,
    onViewDetail,
    onPrint,
    isSelected,
    onToggle
}: {
    record: ConsultationRecord;
    t: any;
    onViewDetail: (id: number) => void;
    onPrint: (id: number) => void;
    isSelected: boolean;
    onToggle: () => void;
}) {
    return (
        <div
            className="border rounded-lg p-4 shadow-sm bg-white flex flex-col gap-2"
        >
            <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                    <Checkbox checked={isSelected} onCheckedChange={onToggle} />
                    <h3 className="font-semibold text-lg">{t("visit")} #{record.visitId}</h3>
                </div>
                <span className="text-sm text-gray-500">{formatDate(new Date(record.visitDate))}</span>
            </div>

            <p className="text-gray-600 text-sm">
                <span className="font-medium">{t("category")}:</span> {record.visitCategory || "-"}
            </p>

            <p className="text-gray-600 text-sm">
                <span className="font-medium">{t("seen.by")}:</span> {record.doctorName || "-"}
            </p>

            {record.complaints && (
                <p className="text-gray-600 text-sm line-clamp-2">
                    <span className="font-medium">{t("chief.complaints")}:</span> {record.complaints}
                </p>
            )}

            <div className="grid grid-cols-2 gap-3 mt-2">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onPrint(record.visitId)}
                    className="w-full"
                >
                    <Printer className="w-4 h-4 mr-2" />
                    Print
                </Button>
                <Button
                    variant="default"
                    size="sm"
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    onClick={() => onViewDetail(record.visitId)}
                >
                    <Eye className="w-4 h-4 mr-2" />
                    View More
                </Button>
            </div>
        </div>
    );
}
