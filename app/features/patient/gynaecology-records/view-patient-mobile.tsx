import { Button } from "@/ui/components/button";
import dayjs from "dayjs";
import { Info, FileText, Pill, FlaskConical, Calendar, ArrowLeft } from "lucide-react";

interface ViewPatientDetailsProps {
    onBack: () => void;
    data: any;
    mode?: "admin" | "patient";
}

export function ViewPatientDetailsMobile({ onBack, data, mode = "admin" }: ViewPatientDetailsProps) {
    if (!data) return null;
    const isPatientMode = mode === "patient";

    return (
        <div className="flex flex-col gap-4 pb-20">
            {/* Header / Back Button if needed - sticking to card content */}
            {!isPatientMode && (
                <div className="mb-2">
                    <Button variant="ghost" size="sm" onClick={onBack} className="-ml-3 text-slate-500 hover:text-slate-700 hover:bg-transparent p-0 flex items-center gap-1">
                        <ArrowLeft className="w-4 h-4" /> Back
                    </Button>
                </div>
            )}

            {/* Visit Information Card */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-5 text-blue-900 font-semibold text-xl">
                    <Info className="w-4 h-4 text-blue-600" />
                    Visit Information
                </div>
                <div className="grid grid-cols-2 gap-y-5 gap-x-4">
                    <div>
                        <div className="text-xs uppercase font-bold text-slate-400 mb-1.5 tracking-wider">VISIT #</div>
                        <div className="text-base font-semibold text-slate-900">{data.visitHeaderEntity?.visitId}</div>
                    </div>
                    <div>
                        <div className="text-xs uppercase font-bold text-slate-400 mb-1.5 tracking-wider">DATE</div>
                        <div className="text-base font-semibold text-slate-900">
                            {data.visitHeaderEntity?.visitDate ? dayjs(data.visitHeaderEntity.visitDate).format("MMM DD, YYYY") : "-"}
                        </div>
                    </div>
                    <div>
                        <div className="text-xs uppercase font-bold text-slate-400 mb-1.5 tracking-wider">MODE</div>
                        <span className="inline-block bg-slate-100 text-slate-600 text-[10px] px-2 py-0.5 rounded border border-slate-200 uppercase font-bold tracking-wide">
                            {data.visitHeaderEntity?.consultationMode || "-"}
                        </span>
                    </div>
                    <div>
                        <div className="text-xs uppercase font-bold text-slate-400 mb-1.5 tracking-wider">SEEN BY</div>
                        <div className="text-base font-semibold text-slate-900">{data.visitHeaderEntity?.doctorName || data.visitHeaderEntity?.seenBy || "-"}</div>
                    </div>
                </div>
            </div>

            {/* Clinical Notes */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-5 text-blue-900 font-semibold text-xl">
                    <FileText className="w-4 h-4 text-blue-600" />
                    Clinical Notes
                </div>
                <div className="space-y-5">
                    <div>
                        <div className="text-xs uppercase font-bold text-slate-400 mb-2 tracking-wider">PRESENT COMPLAINTS</div>
                        <div className="text-base text-slate-900 italic font-medium leading-relaxed">
                            {data.gynaecologyEntity?.presentComplaints || "-"}
                        </div>
                    </div>
                    {/* Divider */}
                    <div className="h-px bg-slate-100" />
                    <div>
                        <div className="text-xs uppercase font-bold text-slate-400 mb-2 tracking-wider">REMARKS</div>
                        <div className="text-base text-slate-900 leading-relaxed font-medium">
                            {data.visitHeaderEntity?.advice || "-"}
                        </div>
                    </div>
                </div>
            </div>

            {/* Prescriptions */}
            <div className="bg-transparent">
                <div className="flex items-center gap-2 mb-3 text-blue-900 font-semibold text-xl px-1">
                    <Pill className="w-4 h-4 text-blue-600" />
                    Prescriptions
                </div>
                <div className="space-y-3">
                    {data.prescriptionDetailsEntities?.length > 0 ? (
                        data.prescriptionDetailsEntities.map((pres: any, idx: number) => (
                            <div key={idx} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm relative overflow-hidden">
                                <div className="flex justify-between items-start mb-1">
                                    <div className="font-bold text-slate-900 text-xl">{pres.medName}</div>
                                    <div className="bg-blue-100 text-blue-700 text-[11px] font-bold px-2 py-0.5 rounded-full border border-blue-200">
                                        {pres.frequency}
                                    </div>
                                </div>
                                <div className="text-xs text-slate-500 font-medium mb-5">
                                    {pres.dose} • {pres.duration}
                                </div>

                                <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-3">
                                    <div>
                                        <div className="text-xs uppercase font-bold text-slate-400 mb-1 tracking-wider">TIMING</div>
                                        <div className="text-base font-semibold text-slate-800 capitalize">
                                            {pres.medIntakeTiming?.replace(/_/g, " ") || "-"}
                                        </div>
                                    </div>
                                    <div>
                                        <div className="text-xs uppercase font-bold text-slate-400 mb-1 tracking-wider">INSTRUCTIONS</div>
                                        <div className="text-base font-medium text-slate-600 italic">
                                            {pres.instructions || "-"}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-sm text-slate-400 italic text-center p-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                            No prescriptions recorded
                        </div>
                    )}
                </div>
            </div>

            {/* Investigations */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <div className="flex items-center gap-2 mb-5 text-blue-900 font-semibold text-xl">
                    <FlaskConical className="w-4 h-4 text-blue-600" />
                    Investigations
                </div>
                <div className="space-y-5">
                    <div>
                        <div className="text-xs uppercase font-bold text-slate-400 mb-3 tracking-wider">LABS</div>
                        {data.investigationHistoryEntity?.some((inv: any) => inv.test) ? (
                            <ul className="space-y-3">
                                {data.investigationHistoryEntity.filter((inv: any) => inv.test).map((inv: any, idx: number) => (
                                    <li key={idx} className="flex items-center gap-3 text-base font-medium text-slate-900">
                                        <span className="w-1.5 h-1.5 rounded-full bg-slate-900 shrink-0" />
                                        {inv.test}
                                    </li>
                                ))}
                            </ul>
                        ) : <div className="text-slate-400 text-sm italic">-</div>}
                    </div>
                    {/* Divider */}
                    <div className="h-px bg-slate-100" />
                    <div>
                        <div className="text-xs uppercase font-bold text-slate-400 mb-3 tracking-wider">SCANS</div>
                        {data.investigationHistoryEntity?.some((inv: any) => inv.scans) ? (
                            <ul className="space-y-3">
                                {data.investigationHistoryEntity.filter((inv: any) => inv.scans).map((inv: any, idx: number) => (
                                    <li key={idx} className="flex items-center gap-3 text-base font-medium text-slate-900">
                                        <span className="w-1.5 h-1.5 rounded-full bg-slate-900 shrink-0" />
                                        {inv.scans}
                                    </li>
                                ))}
                            </ul>
                        ) : <div className="text-slate-400 text-sm italic">-</div>}
                    </div>
                </div>
            </div>

            {/* Follow Up */}
            <div className="bg-blue-50 rounded-xl border border-blue-100 border-dashed p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-600 text-white p-2 rounded-lg">
                            <Calendar className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="text-blue-900 font-bold text-lg">Follow-up Visit</div>

                        </div>
                    </div>
                    <div className="text-right">
                        <div className="text-blue-900 font-bold text-lg">
                            {data.visitHeaderEntity?.followUpDate ? dayjs(data.visitHeaderEntity.followUpDate).format("MMM DD, YYYY") : "-"}
                        </div>
                    </div>
                </div>
            </div>

        </div>
    )
}
