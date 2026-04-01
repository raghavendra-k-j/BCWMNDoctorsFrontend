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
import { useTranslation } from "react-i18next";
import { gynecologyNamespace, prescriptionNamespace } from "@/i18n/namespaces";

interface DesktopPatientViewProps {
    data: any;
    activeTab: 'notes' | 'prescriptions' | 'investigations' | 'followup';
}

export function DesktopPatientView({ data, activeTab }: DesktopPatientViewProps) {
    const { t } = useTranslation(gynecologyNamespace);
    const { t: tPrescription } = useTranslation(prescriptionNamespace);
    return (
        <div className="space-y-4 h-full">
            {activeTab === 'notes' && (
                <div className="space-y-4">
                    <FormCard>
                        <FormCardSection>
                            <FormSectionHeader>
                                <FormSectionTitle className="text-base">{t("present.complaint.title")}</FormSectionTitle>
                            </FormSectionHeader>
                            <FormSectionContent className="p-6">

                                {data.gynaecologyEntity?.presentComplaints || "-"}

                            </FormSectionContent>
                        </FormCardSection>
                    </FormCard>

                    <FormCard>
                        <FormCardSection>
                            <FormSectionHeader>
                                <FormSectionTitle className="text-base">{t("management.remarks")}</FormSectionTitle>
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
                                        <th className="px-4 py-3 text-left w-1/4 whitespace-nowrap">{tPrescription("columns.medicine.name")}</th>
                                        <th className="px-4 py-3 text-left whitespace-nowrap">{tPrescription("columns.dose")}</th>
                                        <th className="px-4 py-3 text-left whitespace-nowrap">{tPrescription("columns.frequency")} / {tPrescription("columns.duration")}</th>
                                        <th className="px-4 py-3 text-left whitespace-nowrap">{tPrescription("columns.timing")}</th>
                                        <th className="px-4 py-3 text-left whitespace-nowrap">{tPrescription("columns.instructions")}</th>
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
                            {t("management.prescriptions.no_prescriptions")}
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'investigations' && (
                <div className="space-y-4">
                    <FormCard>
                        <FormCardSection>
                            <FormSectionHeader>
                                <FormSectionTitle className="text-base">{t("management.lab.test")}</FormSectionTitle>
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
                                <FormSectionTitle className="text-base">{t("management.scans")}</FormSectionTitle>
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
                                <FormSectionTitle className="text-base">{t("management.next_visit.title")}</FormSectionTitle>
                            </FormSectionHeader>
                            <FormSectionContent className="p-6">
                                <div className="grid grid-cols-12 gap-6">
                                    <FormDataItem
                                        label={t("management.next_visit.recommended_date")}
                                        value={data.visitHeaderEntity?.followUpDate ? dayjs(data.visitHeaderEntity.followUpDate).format(facilityConfig.dateFormat) : "-"}
                                        className="col-span-6"
                                    />
                                    <FormDataItem
                                        label={t("management.next_visit.mode")}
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
                                <FormSectionTitle className="text-base">{t("management.printinstructions")}</FormSectionTitle>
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
