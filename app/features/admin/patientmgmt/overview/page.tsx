import { AdminContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { LabTestScanReport } from "./medical-records";
import { GynaeMedicalHistoryOverview } from "./gynae-medicalhistory";
import { MedicalHistoryOverview, MedicalHistoryRecordCount } from "./medical-history";
import { ObstetricHistoryOverview, ObstetricSummaryBadges } from "./obstetric-history-overview";
import { AncPncVisitRisksOverview } from "./anc-pnc-view";
import { usePatientDetailsStore } from "../details/context";
import { Observer } from "mobx-react-lite";
import { AlertCircle, Baby, AlertTriangle, Info, FileText, Stethoscope, ClipboardList, User, Users, ChevronRight, ChevronDown, History, Scissors, Pill } from "lucide-react";
import { RhFactor } from "@/domain/common/models/rh-factor";
import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { MedicalHistoryCategory } from "@/domain/medical-history/models/medical-history-master";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { pregnancyNamespace, obstetricHistoryNamespace } from "@/i18n/namespaces";
import { CurrentPregnancyStore } from "@/features/admin/patientmgmt/currentpregnancy/store";
import { ObstetricHistoryStore } from "@/features/common/obs-history/pregnancyoutcome/store";
import { formatDate } from "@/core/utils/date-fmt";
import { VISPrimarySection, VISSecondarySection } from "@/features/admin/patientmgmt/components/visit-info-sidebar/sidebar";
import { cn } from "@/ui/utils/cn";

export default function PatientOverviewPage() {
    const { t } = useTranslation([pregnancyNamespace, obstetricHistoryNamespace]);
    const patientDetailsStore = usePatientDetailsStore();
    const patientId = patientDetailsStore.patientId;

    const pregStore = useMemo(() => new CurrentPregnancyStore({ t }), [t]);
    const obsStore = useMemo(() => new ObstetricHistoryStore({ t }), [t]);

    const [activeTab, setActiveTab] = useState<"gynae" | "anc" | "reports">("anc");
    const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({ profile: false });

    const toggleItem = (key: string) => {
        setExpandedItems(prev => ({
            ...prev,
            [key]: !prev[key]
        }));
    };

    useEffect(() => {
        if (patientId) {
            pregStore.loadPregnancyData(patientId);
            obsStore.loadObstetricHistory(patientId);
        }
    }, [patientId, pregStore, obsStore]);

    useEffect(() => {
        if (!patientDetailsStore.hasActivePregnancy) {
            setActiveTab("gynae");
        } else {
            setActiveTab("anc");
        }
    }, [patientDetailsStore.hasActivePregnancy]);

    return (
        /* Entire screen scrollable via AdminContainer */
        <AdminContainer scrollable={true} className="p-4 lg:p-6 flex flex-col gap-6 h-full" >
            <Observer>
                {() => {
                    const patientDetails = patientDetailsStore.patientDetails;
                    const gynaeRisks: string[] = [];

                    if (patientDetails.age > 65) {
                        gynaeRisks.push("Age > 65");
                    }

                    const pregnancyRisks: string[] = [];

                    if (patientDetails.age < 18 || patientDetails.age > 35) {
                        pregnancyRisks.push("Age < 18 or Age > 35");
                    }

                    if (patientDetails.bloodRhFactor?.value === RhFactor.NEGATIVE.value) {
                        pregnancyRisks.push("Blood Group Rh -ve");
                    }

                    // For now using placeholders for counts to match design exactly
                    const gynaeCount = 5;
                    const ancCount = 11;
                    const reportsCount = 8;

                    return (
                        <div className="flex flex-col gap-6">
                            {/* Tabs Section */}
                            <div className="flex justify-center -mb-2">
                                <div className="bg-white p-1 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-1 w-full max-w-3xl">
                                    <button
                                        onClick={() => setActiveTab("gynae")}
                                        className={cn(
                                            "flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl transition-all duration-200",
                                            activeTab === "gynae"
                                                ? "bg-indigo-600 text-white shadow-md"
                                                : "text-slate-500 hover:bg-slate-50"
                                        )}
                                    >
                                        <Stethoscope className={cn("size-4", activeTab === "gynae" ? "text-white" : "text-slate-400")} />
                                        <span className="text-[13px] font-bold">Gynae Risk</span>
                                        <span className={cn(
                                            "text-[10px] font-black px-1.5 py-0.5 rounded-full",
                                            activeTab === "gynae" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                                        )}>
                                            {gynaeCount}
                                        </span>
                                    </button>

                                    {patientDetailsStore.hasActivePregnancy && (
                                        <button
                                            onClick={() => setActiveTab("anc")}
                                            className={cn(
                                                "flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl transition-all duration-200",
                                                activeTab === "anc"
                                                    ? "bg-indigo-600 text-white shadow-md"
                                                    : "text-slate-500 hover:bg-slate-50"
                                            )}
                                        >
                                            <Baby className={cn("size-4", activeTab === "anc" ? "text-white" : "text-slate-400")} />
                                            <span className="text-[13px] font-bold">ANC Risk</span>
                                            <span className={cn(
                                                "text-[10px] font-black px-1.5 py-0.5 rounded-full",
                                                activeTab === "anc" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                                            )}>
                                                {ancCount}
                                            </span>
                                        </button>
                                    )}

                                    <button
                                        onClick={() => setActiveTab("reports")}
                                        className={cn(
                                            "flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl transition-all duration-200",
                                            activeTab === "reports"
                                                ? "bg-indigo-600 text-white shadow-md"
                                                : "text-slate-500 hover:bg-slate-50"
                                        )}
                                    >
                                        <ClipboardList className={cn("size-4", activeTab === "reports" ? "text-white" : "text-slate-400")} />
                                        <span className="text-[13px] font-bold">Investigations</span>
                                        <span className={cn(
                                            "text-[10px] font-black px-1.5 py-0.5 rounded-full",
                                            activeTab === "reports" ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                                        )}>
                                            {reportsCount}
                                        </span>
                                    </button>
                                </div>
                            </div>

                            {/* Gynae Risk Summary Section */}
                            {activeTab === "gynae" && (
                                <VISPrimarySection
                                    title="Gynae Risk Summary"
                                    defaultOpen={true}
                                    icon={AlertTriangle}
                                    headerBg="bg-primary-50"
                                    headerIconBg="bg-primary-100"
                                    headerFg="text-primary-700 font-bold"
                                    borderLeft="border-primary-400"
                                    className="rounded-lg border border-primary-100 overflow-hidden shadow-sm sticky top-0 z-10"
                                >
                                    <div className="flex flex-col bg-primary-50/5">
                                        <VISSecondarySection
                                            title="Profile Risks"
                                            defaultOpen={true}
                                            icon={Info}
                                            headerBg="bg-amber-50/50"
                                            headerFg="text-amber-900 font-semibold"
                                            borderLeft="border-amber-400"
                                        >
                                            <div className="py-4 px-4 bg-white/40">
                                                {gynaeRisks.length > 0 ? (
                                                    <div className="flex flex-wrap gap-2">
                                                        {gynaeRisks.map((risk, index) => (
                                                            <div key={index} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-white text-amber-900 border border-amber-200 text-xs font-medium shadow-sm">
                                                                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                                                                <span>{risk}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="p-2 text-secondary italic text-sm text-center">No profile risks identified</div>
                                                )}
                                            </div>
                                        </VISSecondarySection>

                                        <GynaeMedicalHistoryOverview renderMode="accordion" />
                                    </div>
                                </VISPrimarySection>
                            )}

                            {activeTab === "anc" && patientDetailsStore.hasActivePregnancy && (
                                <div className="flex flex-col gap-4">
                                    {/* Premium ANC Sticky Header */}
                                    <div className="sticky top-0 z-20 bg-indigo-600 rounded-t-2xl p-6 shadow-lg border-b border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-white">
                                        <div className="flex items-center gap-4">
                                            <div className="bg-white/20 p-3 rounded-xl shadow-inner">
                                                <User className="size-6 text-white" />
                                            </div>
                                            <div className="flex flex-col gap-1">
                                                <h2 className="text-xl font-bold tracking-tight">ANC Risk Summary</h2>
                                                {/* GPLEA Badges */}
                                                <div className="flex flex-wrap gap-2">
                                                    <span className="bg-white/10 border border-white/20 px-2 py-0.5 rounded text-[11px] font-black tracking-wider">G {obsStore.obsSummaryStore.gravida.value || 0}</span>
                                                    <span className="bg-white/10 border border-white/20 px-2 py-0.5 rounded text-[11px] font-black tracking-wider">P {obsStore.obsSummaryStore.para.value || 0}</span>
                                                    <span className="bg-white/10 border border-white/20 px-2 py-0.5 rounded text-[11px] font-black tracking-wider">L {obsStore.obsSummaryStore.totalLivingChildren.value || 0}</span>
                                                    <span className="bg-white/10 border border-white/20 px-2 py-0.5 rounded text-[11px] font-black tracking-wider">E {obsStore.obsSummaryStore.totalEctopic.value || 0}</span>
                                                    <span className="bg-white/10 border border-white/20 px-2 py-0.5 rounded text-[11px] font-black tracking-wider">A {obsStore.obsSummaryStore.totalAbortions.value || 0}</span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Date Pills on the Right */}
                                        <div className="flex flex-col gap-2 w-full md:w-auto">
                                            {[
                                                { label: "LMP", value: pregStore.lmpDate?.value, color: "bg-white/10" },
                                                { label: "EDD", value: pregStore.eddDate?.value, color: "bg-white/10" },
                                                { label: "Scan EDD", value: pregStore.scanEddDate?.value, color: "bg-indigo-900/40" },
                                            ].map((date, idx) => (
                                                <div key={idx} className={cn("flex items-center justify-between gap-4 px-4 py-1 rounded-lg border border-white/5 text-[11px] font-medium shadow-sm", date.color)}>
                                                    <span className="text-indigo-100 font-bold uppercase opacity-80">{date.label}:</span>
                                                    <span className="font-black">
                                                        {date.value instanceof Date
                                                            ? formatDate(date.value)
                                                            : date.value || "-"}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Risk List Items */}
                                    <div className="flex flex-col gap-2 p-1 bg-slate-50/50 rounded-b-2xl">
                                        {[
                                            {
                                                title: "PROFILE RISKS",
                                                key: "profile",
                                                count: pregnancyRisks.length,
                                                icon: AlertCircle,
                                                dotColor: "bg-blue-500",
                                                labelColor: "text-blue-600",
                                                content: (
                                                    <div className="py-4 px-4 bg-white/40 border-t border-slate-50">
                                                        {pregnancyRisks.length > 0 ? (
                                                            <div className="flex flex-wrap gap-2">
                                                                {pregnancyRisks.map((risk, index) => {
                                                                    let riskClass = "bg-white text-amber-900 border-amber-200";
                                                                    let iconColor = "text-amber-600";
                                                                    if (risk.includes("Rh")) {
                                                                        riskClass = "bg-white text-red-900 border-red-200";
                                                                        iconColor = "text-red-600";
                                                                    }
                                                                    return (
                                                                        <div key={index} className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-medium shadow-sm ${riskClass}`}>
                                                                            {risk.includes("Rh") ? (
                                                                                <AlertCircle className={`w-3.5 h-3.5 ${iconColor}`} />
                                                                            ) : (
                                                                                <AlertTriangle className={`w-3.5 h-3.5 ${iconColor}`} />
                                                                            )}
                                                                            <span>{risk}</span>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        ) : (
                                                            <div className="p-2 text-secondary italic text-sm text-center">No profile risks identified</div>
                                                        )}
                                                    </div>
                                                )
                                            },
                                            {
                                                title: "OBSTETRIC HISTORY RISKS",
                                                key: "obs",
                                                count: 2,
                                                icon: Baby,
                                                dotColor: "bg-emerald-500",
                                                labelColor: "text-emerald-600",
                                                content: (
                                                    <div className="bg-white/40 border-t border-slate-50">
                                                        <ObstetricHistoryOverview />
                                                    </div>
                                                )
                                            },
                                            {
                                                title: "PAST MEDICAL HISTORY",
                                                key: "past_medical",
                                                count: <MedicalHistoryRecordCount patientId={patientId} visitCategories={[VisitInternalCategory.ANC_PNC]} medicalHistoryCategory={MedicalHistoryCategory.PAST_MEDICAL_HISTORY} />,
                                                icon: History,
                                                dotColor: "bg-blue-500",
                                                labelColor: "text-blue-600",
                                                content: (
                                                    <div className="bg-white/40 border-t border-slate-50">
                                                        <MedicalHistoryOverview
                                                            visitCategories={[VisitInternalCategory.ANC_PNC]}
                                                            renderMode="flat"
                                                            categoryLimit={[MedicalHistoryCategory.PAST_MEDICAL_HISTORY.value]}
                                                        />
                                                    </div>
                                                )
                                            },
                                            {
                                                title: "SURGICAL HISTORY",
                                                key: "surgical",
                                                count: <MedicalHistoryRecordCount patientId={patientId} visitCategories={[VisitInternalCategory.ANC_PNC]} medicalHistoryCategory={MedicalHistoryCategory.SURGICAL_HISTORY} />,
                                                icon: Scissors,
                                                dotColor: "bg-purple-500",
                                                labelColor: "text-purple-600",
                                                content: (
                                                    <div className="bg-white/40 border-t border-slate-50">
                                                        <MedicalHistoryOverview
                                                            visitCategories={[VisitInternalCategory.ANC_PNC]}
                                                            renderMode="flat"
                                                            categoryLimit={[MedicalHistoryCategory.SURGICAL_HISTORY.value]}
                                                        />
                                                    </div>
                                                )
                                            },
                                            {
                                                title: "FAMILY HISTORY",
                                                key: "family",
                                                count: <MedicalHistoryRecordCount patientId={patientId} visitCategories={[VisitInternalCategory.ANC_PNC]} medicalHistoryCategory={MedicalHistoryCategory.FAMILY_HISTORY} />,
                                                icon: Users,
                                                dotColor: "bg-green-500",
                                                labelColor: "text-green-600",
                                                content: (
                                                    <div className="bg-white/40 border-t border-slate-50">
                                                        <MedicalHistoryOverview
                                                            visitCategories={[VisitInternalCategory.ANC_PNC]}
                                                            renderMode="flat"
                                                            categoryLimit={[MedicalHistoryCategory.FAMILY_HISTORY.value]}
                                                        />
                                                    </div>
                                                )
                                            },
                                            {
                                                title: "PERSONAL HISTORY",
                                                key: "personal",
                                                count: <MedicalHistoryRecordCount patientId={patientId} visitCategories={[VisitInternalCategory.ANC_PNC]} medicalHistoryCategory={MedicalHistoryCategory.PERSONAL_HISTORY} />,
                                                icon: User,
                                                dotColor: "bg-orange-500",
                                                labelColor: "text-orange-600",
                                                content: (
                                                    <div className="bg-white/40 border-t border-slate-50">
                                                        <MedicalHistoryOverview
                                                            visitCategories={[VisitInternalCategory.ANC_PNC]}
                                                            renderMode="flat"
                                                            categoryLimit={[MedicalHistoryCategory.PERSONAL_HISTORY.value]}
                                                        />
                                                    </div>
                                                )
                                            },
                                            {
                                                title: "DRUG ALLERGIES",
                                                key: "allergies",
                                                count: <MedicalHistoryRecordCount patientId={patientId} visitCategories={[VisitInternalCategory.ANC_PNC]} medicalHistoryCategory={MedicalHistoryCategory.DRUG_ALLERGIES} />,
                                                icon: AlertTriangle,
                                                dotColor: "bg-amber-500",
                                                labelColor: "text-amber-600",
                                                content: (
                                                    <div className="bg-white/40 border-t border-slate-50">
                                                        <MedicalHistoryOverview
                                                            visitCategories={[VisitInternalCategory.ANC_PNC]}
                                                            renderMode="flat"
                                                            categoryLimit={[MedicalHistoryCategory.DRUG_ALLERGIES.value]}
                                                        />
                                                    </div>
                                                )
                                            },
                                            {
                                                title: "ANC VISIT-WISE RISKS",
                                                key: "visit",
                                                count: 4,
                                                icon: ClipboardList,
                                                dotColor: "bg-indigo-500",
                                                labelColor: "text-indigo-600",
                                                content: (
                                                    <div className="py-2 px-4 bg-white/40 border-t border-slate-50">
                                                        <AncPncVisitRisksOverview />
                                                    </div>
                                                )
                                            },
                                        ].map((item, idx) => {
                                            const isOpen = !!expandedItems[item.key];
                                            const Icon = item.icon;
                                            return (
                                                <div key={idx} className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200">
                                                    <div
                                                        className="p-4 flex items-center justify-between cursor-pointer group"
                                                        onClick={() => toggleItem(item.key)}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div className={cn("size-8 flex items-center justify-center rounded-lg shadow-sm border transition-colors",
                                                                isOpen ? cn(item.dotColor, "border-transparent text-white") : "bg-white border-slate-100 text-slate-400 group-hover:bg-slate-50")}>
                                                                <Icon className="size-4" />
                                                            </div>
                                                            <span className={cn("text-xs font-black tracking-widest uppercase transition-colors",
                                                                isOpen ? item.labelColor : "text-slate-500")}>
                                                                {item.title}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-3">
                                                            <div className={cn("min-w-6 h-6 px-1.5 flex items-center justify-center rounded-full text-[10px] font-black shadow-inner transition-colors",
                                                                isOpen ? "bg-white text-slate-800" : cn(item.dotColor, "text-white"))}>
                                                                {item.count}
                                                            </div>
                                                            <div className="text-slate-300 group-hover:text-slate-500 transition-colors">
                                                                {isOpen ? <ChevronDown className="size-4" strokeWidth={3} /> : <ChevronRight className="size-4" strokeWidth={3} />}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    {isOpen && item.content}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Investigations & Reports Section */}
                            {activeTab === "reports" && (
                                <div className="mt-2">
                                    <LabTestScanReport />
                                </div>
                            )}
                        </div>
                    );

                }}
            </Observer>
        </AdminContainer>
    );
}
