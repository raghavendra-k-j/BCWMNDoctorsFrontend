import { Button } from "@/ui/components/button";
import dayjs from "dayjs";
import { facilityConfig } from "@/core/config/facility-config";
import {
    FormCard,
    FormCardSection,
    FormSectionHeader,
    FormSectionTitle,
    FormSectionContent,
} from "@/features/shared/components/card/form-card";
import { FormDataItem } from "@/features/shared/components/form/form-data-item";
import { ArrowLeft } from "lucide-react";

import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";


interface ViewPatientDetailsProps {
    onBack: () => void;
    data: any;
    mode?: "admin" | "patient";
}

export function ViewPatientDetails({ onBack, data, mode = "admin" }: ViewPatientDetailsProps) {
    if (!data) return null;

    const isPatientMode = mode === "patient";

    return (
        <AdminScrollableContainer>
            <FormCard className="flex-1 overflow-auto bg-transparent">
                <FormCardSection>
                    <FormSectionHeader className="pb-4 mb-6 flex items-center justify-between">
                        <FormSectionTitle>Visit Information</FormSectionTitle>
                        {!isPatientMode && (
                            <Button variant="outline" size="sm" onClick={onBack} className="h-8">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back
                            </Button>
                        )}
                    </FormSectionHeader>
                    <FormSectionContent className="mx-4 mb-4">
                        <div className="grid grid-cols-12 gap-x-6 gap-y-4">
                            <FormDataItem
                                label="Visit #"
                                value={data.visitHeaderEntity?.visitId}
                                className="col-span-6 md:col-span-3 lg:col-span-2"
                            />
                            <FormDataItem
                                label="Date"
                                value={data.visitHeaderEntity?.visitDate ? dayjs(data.visitHeaderEntity.visitDate).format(facilityConfig.dateFormat) : "-"}
                                className="col-span-6 md:col-span-3 lg:col-span-2"
                            />
                            <FormDataItem
                                label="Mode"
                                value={
                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700 uppercase border border-blue-100">
                                        {data.visitHeaderEntity?.consultationMode || "-"}
                                    </span>
                                }
                                className="col-span-6 md:col-span-3 lg:col-span-2"
                            />
                            <FormDataItem
                                label="Seen By"
                                value={data.visitHeaderEntity?.doctorName || data.visitHeaderEntity?.seenBy || "-"}
                                className="col-span-6 md:col-span-3 lg:col-span-3"
                            />
                        </div>
                    </FormSectionContent>
                </FormCardSection>

                <FormCardSection>
                    <FormSectionHeader className="pb-4 mb-2">
                        <FormSectionTitle>Clinical Notes</FormSectionTitle>
                    </FormSectionHeader>
                    <FormSectionContent className="mx-4 mb-4">
                        <div className="grid grid-cols-12 gap-6">
                            <FormDataItem
                                label="Present Complaints"
                                value={data.gynaecologyEntity?.presentComplaints || "-"}
                                className="col-span-12 md:col-span-6"
                            />
                            <FormDataItem
                                label=" Remarks"
                                value={data.visitHeaderEntity?.advice || "-"}
                                className="col-span-12 md:col-span-6"
                            />
                        </div>
                    </FormSectionContent>
                </FormCardSection>

                <FormCardSection>
                    <FormSectionHeader className="pb-4 mb-2">
                        <FormSectionTitle>Prescriptions</FormSectionTitle>
                    </FormSectionHeader>
                    <FormSectionContent className="mx-4 mb-4">
                        {data.prescriptionDetailsEntities?.length > 0 ? (
                            <>
                                {/* Desktop Table View */}
                                <div className="hidden md:block border border-slate-200 rounded-lg mt-3 relative">
                                    <table className="min-w-full text-sm">
                                        <thead className="bg-slate-50 text-slate-700 font-semibold border-b border-slate-200 sticky top-0 z-10 shadow-sm">
                                            <tr>
                                                <th className="px-4 py-3 text-left w-1/4 first:rounded-tl-lg">Medicine</th>
                                                <th className="px-4 py-3 text-left">Dose</th>
                                                <th className="px-4 py-3 text-left">Freq</th>
                                                <th className="px-4 py-3 text-left">Duration</th>
                                                <th className="px-4 py-3 text-left">Timing</th>
                                                <th className="px-4 py-3 text-left last:rounded-tr-lg">Instructions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 bg-white">
                                            {data.prescriptionDetailsEntities.map((pres: any, idx: number) => (
                                                <tr key={idx} className="hover:bg-slate-50/50">
                                                    <td className="px-4 py-3 font-medium text-slate-900">{pres.medName}</td>
                                                    <td className="px-4 py-3 text-slate-600">{pres.dose}</td>
                                                    <td className="px-4 py-3 text-slate-600">{pres.frequency}</td>
                                                    <td className="px-4 py-3 text-slate-600">{pres.duration}</td>
                                                    <td className="px-4 py-3 text-blue-600 text-xs font-medium capitalize">{pres.medIntakeTiming?.replace(/_/g, " ")}</td>
                                                    <td className="px-4 py-3 text-slate-500 italic">{pres.instructions}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Mobile Card View */}
                                <div className="md:hidden space-y-3 mt-2">
                                    {data.prescriptionDetailsEntities.map((pres: any, idx: number) => (
                                        <div key={idx} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm relative overflow-hidden">
                                            <div className="flex justify-between items-start mb-1">
                                                <div className="font-bold text-slate-900 text-lg">{pres.medName}</div>
                                                <div className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-200">
                                                    {pres.frequency}
                                                </div>
                                            </div>
                                            <div className="text-xs text-slate-500 font-medium mb-4">
                                                {pres.dose} • {pres.duration}
                                            </div>

                                            <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
                                                <div>
                                                    <div className="text-[10px] uppercase font-bold text-slate-400 mb-1 tracking-wider">TIMING</div>
                                                    <div className="text-sm font-semibold text-slate-800 capitalize">
                                                        {pres.medIntakeTiming?.replace(/_/g, " ") || "-"}
                                                    </div>
                                                </div>
                                                <div>
                                                    <div className="text-[10px] uppercase font-bold text-slate-400 mb-1 tracking-wider">INSTRUCTIONS</div>
                                                    <div className="text-sm font-medium text-slate-600 italic">
                                                        {pres.instructions || "-"}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <div className="text-sm text-slate-400 italic bg-slate-50 rounded p-4 border border-slate-100 border-dashed text-center">
                                No prescriptions recorded for this visit.
                            </div>
                        )}
                    </FormSectionContent>
                </FormCardSection>

                <FormCardSection>
                    <FormSectionHeader className="pb-4 mb-2">
                        <FormSectionTitle>Investigations</FormSectionTitle>
                    </FormSectionHeader>
                    <FormSectionContent className="mx-4 mb-4">
                        <div className="grid grid-cols-12 gap-6">
                            <FormDataItem
                                label="Labs"
                                value={
                                    data.investigationHistoryEntity?.some((inv: any) => inv.test) ? (
                                        <ul className="list-disc list-inside space-y-1">
                                            {data.investigationHistoryEntity
                                                .filter((inv: any) => inv.test)
                                                .map((inv: any, idx: number) => (
                                                    <li key={idx} className="text-slate-700">{inv.test}</li>
                                                ))}
                                        </ul>
                                    ) : "-"
                                }
                                className="col-span-12 md:col-span-6"
                            />
                            <FormDataItem
                                label="Scans"
                                value={
                                    data.investigationHistoryEntity?.some((inv: any) => inv.scans) ? (
                                        <ul className="list-disc list-inside space-y-1">
                                            {data.investigationHistoryEntity
                                                .filter((inv: any) => inv.scans)
                                                .map((inv: any, idx: number) => (
                                                    <li key={idx} className="text-slate-700">{inv.scans}</li>
                                                ))}
                                        </ul>
                                    ) : "-"
                                }
                                className="col-span-12 md:col-span-6"
                            />
                        </div>
                    </FormSectionContent>
                </FormCardSection>

                <FormCardSection>
                    <FormSectionHeader className="pb-4 mb-2">
                        <FormSectionTitle>Follow-up</FormSectionTitle>
                    </FormSectionHeader>
                    <FormSectionContent className="mx-4 mb-4">
                        <div className="grid grid-cols-12 gap-6">
                            <FormDataItem
                                label="Follow-up Date"
                                value={data.visitHeaderEntity?.followUpDate ? dayjs(data.visitHeaderEntity.followUpDate).format(facilityConfig.dateFormat) : "-"}
                                className="col-span-12 md:col-span-4"
                            />
                            <FormDataItem
                                label="Follow-up Mode"
                                value={data.visitHeaderEntity?.followUpMode || "-"}
                                className="col-span-12 md:col-span-4"
                            />
                            <FormDataItem
                                label="Instructions"
                                value={data.visitHeaderEntity?.followUpInstruction || "-"}
                                className="col-span-12 md:col-span-4"
                            />
                        </div>
                    </FormSectionContent>
                </FormCardSection>
            </FormCard>
        </AdminScrollableContainer>
    );
}
