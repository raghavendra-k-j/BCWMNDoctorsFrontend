import { useState } from "react";
import dayjs from "dayjs";
import { facilityConfig } from "@/core/config/facility-config";
import { Clock, Info, Calendar } from "lucide-react";

const READ_MORE_LIMIT = 150;

function ExpandableText({ text }: { text: string }) {
    const [expanded, setExpanded] = useState(false);
    const isLong = text.length > READ_MORE_LIMIT;
    const displayed = isLong && !expanded ? text.slice(0, READ_MORE_LIMIT) : text;

    return (
        <div className="text-sm text-default leading-relaxed break-all">
            {displayed}
            {isLong && !expanded && <span className="text-secondary">...</span>}
            {isLong && (
                <button
                    type="button"
                    onClick={() => setExpanded(v => !v)}
                    className="ml-1 text-primary text-xs font-semibold hover:underline"
                >
                    {expanded ? "read less" : "read more"}
                </button>
            )}
        </div>
    );
}

function SectionCard({ children }: { children: React.ReactNode }) {
    return (
        <div className="bg-surface rounded-lg border border-default shadow-sm overflow-hidden">
            {children}
        </div>
    );
}

function SectionItem({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div>
            <div className="px-4 pt-3 pb-1 bg-surface">
                <h3 className="text-sm font-semibold text-primary">{title}</h3>
            </div>
            <div className="px-4 pb-3 pt-1">
                {children}
            </div>
        </div>
    );
}

interface MobilePatientViewProps {
    data: any;
    activeTab: 'notes' | 'prescriptions' | 'investigations' | 'followup';
}

export function MobilePatientView({ data, activeTab }: MobilePatientViewProps) {
    return (
        <div className="space-y-4">
            {activeTab === 'notes' && (
                <SectionCard>
                    <SectionItem title="Presenting Complaints">
                        <ExpandableText text={data.gynaecologyEntity?.presentComplaints || "-"} />
                    </SectionItem>
                    <div className="mx-4 border-t border-default" />
                    <SectionItem title="Remarks">
                        <ExpandableText text={data.visitHeaderEntity?.advice || "-"} />
                    </SectionItem>
                </SectionCard>
            )}

            {activeTab === 'prescriptions' && (
                <div className="space-y-3">
                    {data.prescriptionDetailsEntities?.length > 0 ? (
                        data.prescriptionDetailsEntities.map((pres: any, idx: number) => (
                            <div key={idx} className="bg-surface rounded-lg border border-default shadow-sm overflow-hidden flex flex-col relative">
                                <div className="w-1.5 absolute left-0 top-0 bottom-0 bg-primary" />
                                <div className="p-4 pl-6 flex gap-3 items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 pr-2">
                                            <h4 className="font-bold text-default text-lg leading-snug mr-1">{pres.medName}</h4>
                                            <span className="font-semibold text-secondary bg-surface px-2 py-0.5 rounded text-xs whitespace-nowrap border border-default">{pres.dose}</span>
                                            <span className="text-tertiary text-sm">•</span>
                                            <span className="text-sm text-secondary font-medium whitespace-nowrap">{pres.duration}</span>
                                        </div>
                                    </div>
                                    <div className="bg-primary/10 text-primary text-[10px] font-bold px-2 py-1 rounded border border-primary/20 uppercase tracking-wide shrink-0">
                                        {pres.frequency}
                                    </div>
                                </div>
                                <div className="px-4 pb-4 pl-6 flex flex-col gap-3">
                                    <div className="flex items-center gap-2.5 text-sm text-default bg-surface p-2.5 rounded-md border border-default">
                                        <Clock className="w-4 h-4 text-primary shrink-0" />
                                        <span className="capitalize font-semibold text-default">{pres.medIntakeTiming?.replace(/_/g, " ") || "-"}</span>
                                    </div>
                                    {pres.instructions && (
                                        <div className="flex flex-col gap-1.5 bg-warning/10 p-2.5 rounded-md border border-warning/20 mt-1">
                                            <span className="text-[10px] uppercase tracking-wider text-warning font-bold flex items-center gap-1.5">
                                                <Info className="w-3.5 h-3.5" /> Instructions
                                            </span>
                                            <div className="text-sm text-default font-medium italic leading-relaxed pl-1">
                                                "{pres.instructions}"
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-sm text-secondary italic bg-surface p-4 border border-default border-dashed rounded-lg text-center">
                            No prescriptions recorded for this visit.
                        </div>
                    )}
                </div>
            )}

            {activeTab === 'investigations' && (
                <SectionCard>
                    <SectionItem title="Labs Test Prescribed">
                        <div className="text-sm">
                            {data.investigationHistoryEntity?.some((inv: any) => inv.test) ? (
                                <ul className="list-disc list-inside space-y-1">
                                    {data.investigationHistoryEntity
                                        .filter((inv: any) => inv.test)
                                        .map((inv: any, idx: number) => (
                                            <li key={idx} className="text-default break-all">{inv.test}</li>
                                        ))}
                                </ul>
                            ) : <span className="text-secondary italic">-</span>}
                        </div>
                    </SectionItem>
                    <div className="mx-4 border-t border-default" />
                    <SectionItem title="Scans/Imaging Prescribed">
                        <div className="text-sm">
                            {data.investigationHistoryEntity?.some((inv: any) => inv.scans) ? (
                                <ul className="list-disc list-inside space-y-1">
                                    {data.investigationHistoryEntity
                                        .filter((inv: any) => inv.scans)
                                        .map((inv: any, idx: number) => (
                                            <li key={idx} className="text-default break-all">{inv.scans}</li>
                                        ))}
                                </ul>
                            ) : <span className="text-secondary italic">-</span>}
                        </div>
                    </SectionItem>
                </SectionCard>
            )}

            {activeTab === 'followup' && (
                <div className="space-y-4">
                    <div className="bg-surface rounded-lg border border-default shadow-sm overflow-hidden flex flex-col relative">
                        <div className="w-1.5 absolute left-0 top-0 bottom-0 bg-primary" />
                        <div className="p-4 pl-6 flex flex-col gap-5">
                            <div className="flex items-center gap-3">
                                <div className="bg-primary/10 p-2 rounded-md text-primary">
                                    <Calendar className="w-5 h-5" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs font-semibold text-secondary uppercase tracking-wide">Next Appointment</span>
                                    <div className="flex items-center gap-2 mt-0.5">
                                        <span className="text-base font-bold text-default">
                                            {data.visitHeaderEntity?.followUpDate
                                                ? dayjs(data.visitHeaderEntity.followUpDate).format(facilityConfig.dateFormat)
                                                : "Not Scheduled"}
                                        </span>
                                        {data.visitHeaderEntity?.followUpMode && (
                                            <span className="px-2 py-0.5 bg-surface text-secondary text-[10px] uppercase font-bold rounded-full tracking-wider border border-default ml-1">
                                                {data.visitHeaderEntity.followUpMode}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    {data.visitHeaderEntity?.followUpInstruction && (
                        <div className="bg-surface rounded-lg border border-default shadow-sm overflow-hidden flex flex-col relative">
                            <div className="w-1.5 absolute left-0 top-0 bottom-0 bg-warning" />
                            <div className="p-4 pl-6 flex flex-col gap-3">
                                <div className="flex items-center gap-2 mb-1">
                                    <Info className="w-4 h-4 text-warning" />
                                    <span className="text-xs font-bold text-warning uppercase tracking-wide">Instructions</span>
                                </div>
                                <div className="text-sm text-default leading-relaxed whitespace-pre-wrap">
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
