import dayjs from "dayjs";
import { facilityConfig } from "@/core/config/facility-config";
import {
    FormCard,
    FormCardSection,
    FormSectionHeader,
    FormSectionTitle,
    FormSectionContent,
} from "@/features/shared/components/card/form-card";
import { Clock, Info, Calendar } from "lucide-react";
import { useTranslation } from "react-i18next";
import { gynecologyNamespace } from "@/i18n/namespaces";

interface MobilePatientViewProps {
    data: any;
    activeTab: 'notes' | 'prescriptions' | 'investigations' | 'followup';
}

export function MobilePatientView({ data, activeTab }: MobilePatientViewProps) {
    const { t } = useTranslation(gynecologyNamespace);
    return (
        <div className="space-y-4">
            {activeTab === 'notes' && (
                <div className="space-y-4">
                    <FormCard>
                        <FormCardSection>
                            <FormSectionHeader>
                                <FormSectionTitle className="px-3 sm:px-6">{t("present.complaint.title")}</FormSectionTitle>
                            </FormSectionHeader>
                            <FormSectionContent className="p-3">
                                <div className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed break-all">
                                    {data.gynaecologyEntity?.presentComplaints || "-"}
                                </div>
                            </FormSectionContent>
                        </FormCardSection>
                    </FormCard>

                    <FormCard>
                        <FormCardSection>
                            <FormSectionHeader>
                                <FormSectionTitle className="px-3 sm:px-6">{t("management.remarks")}</FormSectionTitle>
                            </FormSectionHeader>
                            <FormSectionContent className="p-3">
                                <div className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed break-all">
                                    {data.visitHeaderEntity?.advice || "-"}
                                </div>
                            </FormSectionContent>
                        </FormCardSection>
                    </FormCard>
                </div>
            )}

            {activeTab === 'prescriptions' && (
                <div className="space-y-4">
                    {data.prescriptionDetailsEntities?.length > 0 ? (
                        <div className="space-y-3">
                            {data.prescriptionDetailsEntities.map((pres: any, idx: number) => (
                                <div key={idx} className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden flex flex-col relative">
                                    <div className="w-1.5 absolute left-0 top-0 bottom-0 bg-blue-500" />
                                    <div className="p-4 pl-6 flex gap-3 items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 pr-2">
                                                <h4 className="font-bold text-slate-900 text-lg leading-snug mr-1">{pres.medName}</h4>
                                                <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-xs whitespace-nowrap">{pres.dose}</span>
                                                <span className="text-slate-300 text-sm">•</span>
                                                <span className="text-sm text-slate-600 font-medium whitespace-nowrap">{pres.duration}</span>
                                            </div>
                                        </div>
                                        <div className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-1 rounded border border-blue-100 uppercase tracking-wide shrink-0">
                                            {pres.frequency}
                                        </div>
                                    </div>

                                    <div className="px-4 pb-4 pl-6 flex flex-col gap-3">
                                        <div className="flex items-center gap-2.5 text-sm text-slate-700 bg-slate-50/80 p-2.5 rounded-md border border-slate-100">
                                            <Clock className="w-4 h-4 text-blue-500 shrink-0" />
                                            <span className="capitalize font-semibold text-slate-800">{pres.medIntakeTiming?.replace(/_/g, " ") || "-"}</span>
                                        </div>

                                        {pres.instructions && (
                                            <div className="flex flex-col gap-1.5 bg-amber-50 p-2.5 rounded-md border border-amber-100 mt-1">
                                                <span className="text-[10px] uppercase tracking-wider text-amber-600/80 font-bold flex items-center gap-1.5">
                                                    <Info className="w-3.5 h-3.5" /> Instructions
                                                </span>
                                                <div className="text-sm text-slate-700 font-medium italic leading-relaxed pl-1">
                                                    "{pres.instructions}"
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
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
                                <FormSectionTitle className="px-3 sm:px-6">{t("management.lab.test")}</FormSectionTitle>
                            </FormSectionHeader>
                            <FormSectionContent className="p-3">
                                <div className="text-sm">
                                    {data.investigationHistoryEntity?.some((inv: any) => inv.test) ? (
                                        <ul className="list-disc list-inside space-y-1">
                                            {data.investigationHistoryEntity
                                                .filter((inv: any) => inv.test)
                                                .map((inv: any, idx: number) => (
                                                    <li key={idx} className="text-slate-700">{inv.test}</li>
                                                ))}
                                        </ul>
                                    ) : <div className="text-slate-400 italic">-</div>}
                                </div>
                            </FormSectionContent>
                        </FormCardSection>
                    </FormCard>

                    <FormCard>
                        <FormCardSection>
                            <FormSectionHeader>
                                <FormSectionTitle className="px-3 sm:px-6">{t("management.scans")}</FormSectionTitle>
                            </FormSectionHeader>
                            <FormSectionContent className="p-3">
                                <div className="text-sm">
                                    {data.investigationHistoryEntity?.some((inv: any) => inv.scans) ? (
                                        <ul className="list-disc list-inside space-y-1">
                                            {data.investigationHistoryEntity
                                                .filter((inv: any) => inv.scans)
                                                .map((inv: any, idx: number) => (
                                                    <li key={idx} className="text-slate-700">{inv.scans}</li>
                                                ))}
                                        </ul>
                                    ) : <div className="text-slate-400 italic">-</div>}
                                </div>
                            </FormSectionContent>
                        </FormCardSection>
                    </FormCard>
                </div>
            )}

            {activeTab === 'followup' && (
                <div className="space-y-4">
                    {/* Card 1: Visit Details */}
                    <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden flex flex-col relative">
                        <div className="w-1.5 absolute left-0 top-0 bottom-0 bg-blue-500" />
                        <div className="p-4 pl-6 flex flex-col gap-5">
                            <div className="flex items-center gap-3">
                                <div className="bg-blue-50 p-2 rounded-md text-blue-600">
                                    <Calendar className="w-5 h-5" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{t("management.next_visit.next_appointment")}</span>
                                    <div className="flex items-center gap-2 mt-0.5">
                                        <span className="text-base font-bold text-slate-900">
                                            {data.visitHeaderEntity?.followUpDate
                                                ? dayjs(data.visitHeaderEntity.followUpDate).format(facilityConfig.dateFormat)
                                                : t("management.next_visit.not_scheduled")}
                                        </span>
                                        {data.visitHeaderEntity?.followUpMode && (
                                            <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] uppercase font-bold rounded-full tracking-wider border border-slate-200 ml-1">
                                                {data.visitHeaderEntity.followUpMode}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Card 2: Instructions */}
                    {data.visitHeaderEntity?.followUpInstruction && (
                        <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden flex flex-col relative">
                            <div className="w-1.5 absolute left-0 top-0 bottom-0 bg-amber-500" />
                            <div className="p-4 pl-6 flex flex-col gap-3">
                                <div className="flex items-center gap-2 mb-1">
                                    <Info className="w-4 h-4 text-amber-500" />
                                    <span className="text-xs font-bold text-amber-700 uppercase tracking-wide">{t("management.printinstructions")}</span>
                                </div>
                                <div className="text-sm text-slate-900 leading-relaxed whitespace-pre-wrap">
                                    {data.visitHeaderEntity.followUpInstruction}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
