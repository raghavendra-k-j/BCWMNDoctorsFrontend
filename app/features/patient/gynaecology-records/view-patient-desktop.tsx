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
import { cn } from "@/ui/utils/cn";

interface DesktopPatientViewProps {
    data: any;
    activeTab: 'notes' | 'prescriptions' | 'investigations' | 'followup';
}

export function DesktopPatientView({ data, activeTab }: DesktopPatientViewProps) {
    return (
        <div className="space-y-4 h-full">
            {activeTab === 'notes' && (
                <div className="space-y-4">
                    <FormCard>
                        <FormCardSection>
                            <FormSectionHeader>
                                <FormSectionTitle className="text-base">Presenting Complaints</FormSectionTitle>
                            </FormSectionHeader>
                            <FormSectionContent className="p-6">

                                {data.gynaecologyEntity?.presentComplaints || "-"}

                            </FormSectionContent>
                        </FormCardSection>
                    </FormCard>

                    <FormCard>
                        <FormCardSection>
                            <FormSectionHeader>
                                <FormSectionTitle className="text-base">Remarks</FormSectionTitle>
                            </FormSectionHeader>
                            <FormSectionContent className="p-6">

                                {data.visitHeaderEntity?.advice || "-"}

                            </FormSectionContent>
                        </FormCardSection>
                    </FormCard>
                </div>
            )}

            {activeTab === 'prescriptions' && (
                <div className="space-y-4">
                    {data.prescriptionDetailsEntities?.length > 0 ? (
                        <div className="border border-slate-200 mt-3 relative rounded-lg overflow-hidden">
                            <table className="min-w-full text-sm">
                                <thead className="bg-slate-50 font-semibold border-b border-slate-200 sticky top-0 z-10 shadow-sm">
                                    <tr className="divide-x divide-slate-200">
                                        <th className="px-4 py-3 text-left w-1/4 whitespace-nowrap">Medicine</th>
                                        <th className="px-4 py-3 text-left whitespace-nowrap">Dose</th>
                                        <th className="px-4 py-3 text-left whitespace-nowrap">Frequency / Duration</th>
                                        <th className="px-4 py-3 text-left whitespace-nowrap">Timing</th>
                                        <th className="px-4 py-3 text-left whitespace-nowrap">Instructions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200 bg-white">
                                    {data.prescriptionDetailsEntities.map((pres: any, idx: number) => (
                                        <tr key={idx} className="hover:bg-slate-50/50 divide-x divide-slate-200">
                                            <td className="px-4 py-3 font-medium text-slate-900">{pres.medName}</td>
                                            <td className="px-4 py-3 whitespace-nowrap">{pres.dose}</td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="font-medium">{pres.frequency}</span>
                                                    {pres.duration && (
                                                        <>
                                                            <span className="text-slate-300">|</span>
                                                            <span className="text-slate-600">{pres.duration}</span>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-xs font-medium capitalize whitespace-nowrap">{pres.medIntakeTiming?.replace(/_/g, " ")}</td>
                                            <td className="px-4 py-3 italic text-slate-600">{pres.instructions || "-"}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-sm text-slate-400 italic bg-slate-50 p-4 border border-slate-100 border-dashed text-center">
                            No prescriptions recorded for this visit.
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'investigations' && (
                <div className="space-y-4">
                    <FormCard>
                        <FormCardSection>
                            <FormSectionHeader>
                                <FormSectionTitle className="text-base">Labs Test Prescribed</FormSectionTitle>
                            </FormSectionHeader>
                            <FormSectionContent className="p-6">
                                <div >
                                    {data.investigationHistoryEntity?.some((inv: any) => inv.test) ? (
                                        <ul className="list-disc list-inside space-y-1">
                                            {data.investigationHistoryEntity
                                                .filter((inv: any) => inv.test)
                                                .map((inv: any, idx: number) => (
                                                    <li key={idx} >{inv.test}</li>
                                                ))}
                                        </ul>
                                    ) : <div className="italic">-</div>}
                                </div>
                            </FormSectionContent>
                        </FormCardSection>
                    </FormCard>

                    <FormCard>
                        <FormCardSection>
                            <FormSectionHeader>
                                <FormSectionTitle className="text-base">Scans/Imaging Prescribed</FormSectionTitle>
                            </FormSectionHeader>
                            <FormSectionContent className="p-6">
                                <div >
                                    {data.investigationHistoryEntity?.some((inv: any) => inv.scans) ? (
                                        <ul className="list-disc list-inside space-y-1">
                                            {data.investigationHistoryEntity
                                                .filter((inv: any) => inv.scans)
                                                .map((inv: any, idx: number) => (
                                                    <li key={idx} >{inv.scans}</li>
                                                ))}
                                        </ul>
                                    ) : <div className=" italic">-</div>}
                                </div>
                            </FormSectionContent>
                        </FormCardSection>
                    </FormCard>
                </div>
            )}

            {activeTab === 'followup' && (
                <div className="space-y-4">
                    <FormCard>
                        <FormCardSection>
                            <FormSectionHeader>
                                <FormSectionTitle className="text-base">Next Visit</FormSectionTitle>
                            </FormSectionHeader>
                            <FormSectionContent className="p-6">
                                <div className="grid grid-cols-12 gap-6">
                                    <FormDataItem
                                        label="Recommended Date"
                                        value={data.visitHeaderEntity?.followUpDate ? dayjs(data.visitHeaderEntity.followUpDate).format(facilityConfig.dateFormat) : "-"}
                                        className="col-span-6"
                                    />
                                    <FormDataItem
                                        label=" Mode"
                                        value={data.visitHeaderEntity?.followUpMode || "-"}
                                        className="col-span-6"
                                    />
                                </div>
                            </FormSectionContent>
                        </FormCardSection>
                    </FormCard>

                    <FormCard>
                        <FormCardSection>
                            <FormSectionHeader>
                                <FormSectionTitle className="text-base">Instructions</FormSectionTitle>
                            </FormSectionHeader>
                            <FormSectionContent className="p-6">

                                {data.visitHeaderEntity?.followUpInstruction || "-"}

                            </FormSectionContent>
                        </FormCardSection>
                    </FormCard>
                </div>
            )}
        </div>
    );
}
