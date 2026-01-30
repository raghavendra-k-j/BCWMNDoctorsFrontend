import React from "react";
import { Eye } from "lucide-react";
import { PatientConsultationStore } from "../store";
import type { ConsultationRecord } from "../model";
import { formatDate } from "@/core/utils/date-fmt";
import { Button } from "@/ui/components/button";
import { DataTableEmpty } from "@/features/shared/components/datatable/data-table-state-views";

export function ConsultationMobileList({
    store,
    t,
    onViewDetail
}: {
    store: PatientConsultationStore;
    t: any;
    onViewDetail: (id: number) => void;
}) {
    return (
        <div className="h-full flex flex-col">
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
}

function ConsultationMobileCard({
    record,
    t,
    onViewDetail
}: {
    record: ConsultationRecord;
    t: any;
    onViewDetail: (id: number) => void;
}) {
    return (
        <div
            className="border rounded-lg p-4 shadow-sm bg-white flex flex-col gap-2"
        >
            <div className="flex justify-between items-start">
                <h3 className="font-semibold text-lg">{t("visit")} #{record.visitId}</h3>
                <span className="text-sm text-gray-500">{formatDate(new Date(record.visitDate))}</span>
            </div>

            <p className="text-gray-600 text-sm">
                <span className="font-medium">{t("category")}:</span> {record.visitCategory || "-"}
            </p>

            <p className="text-gray-600 text-sm">
                <span className="font-medium">{t("seenBy")}:</span> {record.doctorName || "-"}
            </p>

            {record.complaints && (
                <p className="text-gray-600 text-sm line-clamp-2">
                    <span className="font-medium">{t("chiefComplaints")}:</span> {record.complaints}
                </p>
            )}

            {record.diagnosis && (
                <p className="text-gray-600 text-sm line-clamp-2">
                    <span className="font-medium">{t("diagnosis")}:</span> {record.diagnosis}
                </p>
            )}

            <Button
                variant="outline"
                size="sm"
                className="mt-2 w-full"
                onClick={() => onViewDetail(record.visitId)}
            >
                <Eye className="w-4 h-4 mr-2" />
                {t("viewDetails")}
            </Button>
        </div>
    );
}
