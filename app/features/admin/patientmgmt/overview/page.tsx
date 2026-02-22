// import { AdminContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
// import { LabTestScanReport } from "./medical-records";
// import { GynaeMedicalHistoryOverview } from "./gynae-medicalhistory";
// import { MedicalHistoryOverview, MedicalHistoryRecordCount } from "./medical-history";
// import { ObstetricHistoryOverview } from "./obstetric-history-overview";
// import { AncPncVisitRisksOverview } from "./anc-pnc-view";
// import { usePatientDetailsStore } from "../details/context";
// import { Observer } from "mobx-react-lite";
// import {
//     AlertCircle, Baby, AlertTriangle, Info,
//     Stethoscope, ClipboardList, User, Users,
//     ChevronRight, ChevronDown, ChevronUp, History, Scissors
// } from "lucide-react";
// import { RhFactor } from "@/domain/common/models/rh-factor";
// import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
// import { MedicalHistoryCategory } from "@/domain/medical-history/models/medical-history-master";
// import { useEffect, useMemo, useState } from "react";
// import { useTranslation } from "react-i18next";
// import { pregnancyNamespace, obstetricHistoryNamespace } from "@/i18n/namespaces";
// import { CurrentPregnancyStore } from "@/features/admin/patientmgmt/currentpregnancy/store";
// import { ObstetricHistoryStore } from "@/features/common/obs-history/pregnancyoutcome/store";
// import { formatDate } from "@/core/utils/date-fmt";
// import { VISPrimarySection, VISSecondarySection } from "@/features/admin/patientmgmt/components/visit-info-sidebar/sidebar";
// import { cn } from "@/ui/utils/cn";



// export default function PatientOverviewPage() {
//     const { t } = useTranslation([pregnancyNamespace, obstetricHistoryNamespace]);
//     const patientDetailsStore = usePatientDetailsStore();
//     const patientId = patientDetailsStore.patientId;

//     const pregStore = useMemo(() => new CurrentPregnancyStore({ t }), [t]);
//     const obsStore = useMemo(() => new ObstetricHistoryStore({ t }), [t]);

//     const [activeTab, setActiveTab] = useState<"gynae" | "anc" | "reports">("anc");
//     const ALL_ACCORDION_KEYS = ["profile", "obs", "past_medical", "surgical", "family", "personal", "allergies", "visit"];

//     // All accordions open by default
//     const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>(
//         Object.fromEntries(ALL_ACCORDION_KEYS.map(k => [k, true]))
//     );

//     // Derived: are all currently expanded?
//     const allExpanded = ALL_ACCORDION_KEYS.every(k => expandedItems[k]);

//     const toggleItem = (key: string) => {
//         setExpandedItems(prev => ({ ...prev, [key]: !prev[key] }));
//     };

//     // Expand or collapse all accordions at once
//     const toggleAllAccordions = () => {
//         const next = !allExpanded;
//         setExpandedItems(Object.fromEntries(ALL_ACCORDION_KEYS.map(k => [k, next])));
//     };

//     useEffect(() => {
//         if (patientId) {
//             pregStore.loadPregnancyData(patientId);
//             obsStore.loadObstetricHistory(patientId);
//         }
//     }, [patientId, pregStore, obsStore]);

//     useEffect(() => {
//         if (!patientDetailsStore.hasActivePregnancy) {
//             setActiveTab("gynae");
//         } else {
//             setActiveTab("anc");
//         }
//     }, [patientDetailsStore.hasActivePregnancy]);

//     return (
//         <AdminContainer scrollable={false} className="flex flex-col h-full overflow-hidden">
//             <Observer>
//                 {() => {
//                     const patientDetails = patientDetailsStore.patientDetails;

//                     const gynaeRisks: string[] = [];
//                     if (patientDetails.age > 65) gynaeRisks.push("Age > 65");

//                     const pregnancyRisks: string[] = [];
//                     if (patientDetails.age < 18 || patientDetails.age > 35) pregnancyRisks.push("Age < 18 or Age > 35");
//                     if (patientDetails.bloodRhFactor?.value === RhFactor.NEGATIVE.value) pregnancyRisks.push("Blood Group Rh -ve");

//                     const gynaeCount = 5;
//                     const ancCount = 11;
//                     const reportsCount = 8;

//                     const accordionItems = [
//                         {
//                             title: "PROFILE RISKS",
//                             key: "profile",
//                             count: pregnancyRisks.length,
//                             icon: AlertCircle,
//                             dotColor: "bg-blue-500",
//                             labelColor: "text-blue-600",
//                             content: (
//                                 <div className="py-4 px-4 bg-white/40 border-t border-slate-50">
//                                     {pregnancyRisks.length > 0 ? (
//                                         <div className="flex flex-wrap gap-2">
//                                             {pregnancyRisks.map((risk, index) => {
//                                                 const isRh = risk.includes("Rh");
//                                                 return (
//                                                     <div key={index} className={cn(
//                                                         "inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-medium shadow-sm",
//                                                         isRh ? "bg-white text-red-900 border-red-200" : "bg-white text-amber-900 border-amber-200"
//                                                     )}>
//                                                         {isRh
//                                                             ? <AlertCircle className="w-3.5 h-3.5 text-red-600" />
//                                                             : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
//                                                         <span>{risk}</span>
//                                                     </div>
//                                                 );
//                                             })}
//                                         </div>
//                                     ) : (
//                                         <div className="p-2 text-secondary italic text-sm text-center">No profile risks identified</div>
//                                     )}
//                                 </div>
//                             )
//                         },
//                         {
//                             title: "OBSTETRIC HISTORY RISKS",
//                             key: "obs",
//                             count: 2,
//                             icon: Baby,
//                             dotColor: "bg-emerald-500",
//                             labelColor: "text-emerald-600",
//                             content: <div className="bg-white/40 border-t border-slate-50"><ObstetricHistoryOverview /></div>
//                         },
//                         {
//                             title: "PAST MEDICAL HISTORY",
//                             key: "past_medical",
//                             count: <MedicalHistoryRecordCount patientId={patientId} visitCategories={[VisitInternalCategory.ANC_PNC]} medicalHistoryCategory={MedicalHistoryCategory.PAST_MEDICAL_HISTORY} />,
//                             icon: History,
//                             dotColor: "bg-blue-500",
//                             labelColor: "text-blue-600",
//                             content: <div className="bg-white/40 border-t border-slate-50"><MedicalHistoryOverview visitCategories={[VisitInternalCategory.ANC_PNC]} renderMode="flat" categoryLimit={[MedicalHistoryCategory.PAST_MEDICAL_HISTORY.value]} /></div>
//                         },
//                         {
//                             title: "SURGICAL HISTORY",
//                             key: "surgical",
//                             count: <MedicalHistoryRecordCount patientId={patientId} visitCategories={[VisitInternalCategory.ANC_PNC]} medicalHistoryCategory={MedicalHistoryCategory.SURGICAL_HISTORY} />,
//                             icon: Scissors,
//                             dotColor: "bg-purple-500",
//                             labelColor: "text-purple-600",
//                             content: <div className="bg-white/40 border-t border-slate-50"><MedicalHistoryOverview visitCategories={[VisitInternalCategory.ANC_PNC]} renderMode="flat" categoryLimit={[MedicalHistoryCategory.SURGICAL_HISTORY.value]} /></div>
//                         },
//                         {
//                             title: "FAMILY HISTORY",
//                             key: "family",
//                             count: <MedicalHistoryRecordCount patientId={patientId} visitCategories={[VisitInternalCategory.ANC_PNC]} medicalHistoryCategory={MedicalHistoryCategory.FAMILY_HISTORY} />,
//                             icon: Users,
//                             dotColor: "bg-green-500",
//                             labelColor: "text-green-600",
//                             content: <div className="bg-white/40 border-t border-slate-50"><MedicalHistoryOverview visitCategories={[VisitInternalCategory.ANC_PNC]} renderMode="flat" categoryLimit={[MedicalHistoryCategory.FAMILY_HISTORY.value]} /></div>
//                         },
//                         {
//                             title: "PERSONAL HISTORY",
//                             key: "personal",
//                             count: <MedicalHistoryRecordCount patientId={patientId} visitCategories={[VisitInternalCategory.ANC_PNC]} medicalHistoryCategory={MedicalHistoryCategory.PERSONAL_HISTORY} />,
//                             icon: User,
//                             dotColor: "bg-orange-500",
//                             labelColor: "text-orange-600",
//                             content: <div className="bg-white/40 border-t border-slate-50"><MedicalHistoryOverview visitCategories={[VisitInternalCategory.ANC_PNC]} renderMode="flat" categoryLimit={[MedicalHistoryCategory.PERSONAL_HISTORY.value]} /></div>
//                         },
//                         {
//                             title: "DRUG ALLERGIES",
//                             key: "allergies",
//                             count: <MedicalHistoryRecordCount patientId={patientId} visitCategories={[VisitInternalCategory.ANC_PNC]} medicalHistoryCategory={MedicalHistoryCategory.DRUG_ALLERGIES} />,
//                             icon: AlertTriangle,
//                             dotColor: "bg-amber-500",
//                             labelColor: "text-amber-600",
//                             content: <div className="bg-white/40 border-t border-slate-50"><MedicalHistoryOverview visitCategories={[VisitInternalCategory.ANC_PNC]} renderMode="flat" categoryLimit={[MedicalHistoryCategory.DRUG_ALLERGIES.value]} /></div>
//                         },
//                         {
//                             title: "ANC VISIT-WISE RISKS",
//                             key: "visit",
//                             count: 4,
//                             icon: ClipboardList,
//                             dotColor: "bg-indigo-500",
//                             labelColor: "text-indigo-600",
//                             content: <div className="py-2 px-4 bg-white/40 border-t border-slate-50"><AncPncVisitRisksOverview /></div>
//                         },
//                     ];

//                     return (
//                         <>
//                             {/* ── RIGHT: Full width column with tabs + header + scroll ── */}
//                             <div className="flex flex-col flex-1 min-w-0 overflow-hidden">

//                                 {/* ── Horizontal Tabs — pill style with gaps ── */}
//                                 <div className="flex-none flex items-center gap-2 bg-white border-b border-slate-100 z-30 px-4 py-2">
//                                     {[
//                                         ...(patientDetailsStore.hasActivePregnancy ? [{ key: "anc" as const, label: "ANC Risk", icon: Baby, count: ancCount }] : []),
//                                         { key: "gynae" as const, label: "Gynae Risk", icon: Stethoscope, count: gynaeCount },
//                                         { key: "reports" as const, label: "Investigations", icon: ClipboardList, count: reportsCount },
//                                     ].map(({ key, label, icon: Icon, count }) => {
//                                         const isActive = activeTab === key;
//                                         return (
//                                             <button
//                                                 key={key}
//                                                 onClick={() => setActiveTab(key)}
//                                                 className={cn(
//                                                     "flex items-center gap-1.5 py-1.5 px-3 rounded-md text-[11px] font-bold transition-all duration-200 whitespace-nowrap",
//                                                     isActive
//                                                         ? "bg-indigo-600 text-white shadow-sm"
//                                                         : "text-slate-500 hover:text-slate-700 hover:bg-slate-100"
//                                                 )}
//                                             >
//                                                 <Icon className="size-3.5 shrink-0" />
//                                                 <span>{label}</span>
//                                                 <span className={cn(
//                                                     "text-[9px] font-black px-1.5 py-0.5 rounded leading-none",
//                                                     isActive ? "bg-white/25 text-white" : "bg-slate-100 text-slate-500"
//                                                 )}>{count}</span>
//                                             </button>
//                                         );
//                                     })}
//                                 </div>

//                                 {/* ── ZONE 2: ANC Summary Header (fixed) — single row with all info ── */}
//                                 {activeTab === "anc" && patientDetailsStore.hasActivePregnancy && (
//                                     <div
//                                         className="flex-none z-20 bg-indigo-600 shadow-lg px-5 py-3 flex items-center justify-between gap-4 cursor-pointer select-none"
//                                         onClick={toggleAllAccordions}
//                                     >
//                                         {/* LEFT: Title + GPLEA */}
//                                         <div className="flex items-center gap-3 min-w-0">
//                                             <div className="bg-white/20 p-2 rounded-lg shadow-inner shrink-0">
//                                                 <User className="size-4 text-white" />
//                                             </div>
//                                             <div className="flex flex-col gap-1 min-w-0">
//                                                 <h2 className="text-sm font-bold text-white tracking-tight leading-none">ANC Risk Summary</h2>
//                                                 <div className="flex flex-wrap gap-1.5">
//                                                     {[
//                                                         { label: "G", value: obsStore.obsSummaryStore.gravida.value },
//                                                         { label: "P", value: obsStore.obsSummaryStore.para.value },
//                                                         { label: "L", value: obsStore.obsSummaryStore.totalLivingChildren.value },
//                                                         { label: "E", value: obsStore.obsSummaryStore.totalEctopic.value },
//                                                         { label: "A", value: obsStore.obsSummaryStore.totalAbortions.value },
//                                                     ].map(({ label, value }) => (
//                                                         <span key={label} className="bg-white/10 border border-white/20 px-2 py-0.5 rounded text-[10px] font-black tracking-wider text-white">
//                                                             {label} {value || 0}
//                                                         </span>
//                                                     ))}
//                                                 </div>
//                                             </div>
//                                         </div>

//                                         {/* CENTER: LMP / EDD / Scan EDD */}
//                                         <div className="flex items-center gap-2 shrink-0">
//                                             {[
//                                                 { label: "LMP", value: pregStore.lmpDate?.value },
//                                                 { label: "EDD", value: pregStore.eddDate?.value },
//                                                 { label: "Scan EDD", value: pregStore.scanEddDate?.value },
//                                             ].map((date, idx) => (
//                                                 <div key={idx} className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 border border-white/10 text-[11px] text-white">
//                                                     <span className="text-indigo-200 font-bold uppercase opacity-80 text-[9px]">{date.label}</span>
//                                                     <span className="font-black">
//                                                         {date.value instanceof Date ? formatDate(date.value) : date.value || "—"}
//                                                     </span>
//                                                 </div>
//                                             ))}
//                                         </div>

//                                         {/* RIGHT: Expand/Collapse All */}
//                                         <div className="flex items-center gap-1.5 shrink-0">
//                                             <span className="text-[10px] text-white/60 font-semibold">
//                                                 {allExpanded ? "Collapse All" : "Expand All"}
//                                             </span>
//                                             <div className="bg-white/15 rounded-lg px-1.5 py-1 hover:bg-white/25 transition-colors flex flex-col items-center leading-none">
//                                                 <ChevronUp className={cn("size-3 text-white transition-opacity", allExpanded ? "opacity-100" : "opacity-40")} strokeWidth={3} />
//                                                 <ChevronDown className={cn("size-3 text-white transition-opacity", allExpanded ? "opacity-40" : "opacity-100")} strokeWidth={3} />
//                                             </div>
//                                         </div>
//                                     </div>
//                                 )}

//                                 {/* ── ZONE 3: Scrollable Content ── */}
//                                 <div className="flex-1 overflow-y-auto">

//                                     {/* Gynae Tab */}
//                                     {activeTab === "gynae" && (
//                                         <div className="p-4 lg:p-6">
//                                             <VISPrimarySection
//                                                 title="Gynae Risk Summary"
//                                                 defaultOpen={true}
//                                                 icon={AlertTriangle}
//                                                 headerBg="bg-primary-50"
//                                                 headerIconBg="bg-primary-100"
//                                                 headerFg="text-primary-700 font-bold"
//                                                 borderLeft="border-primary-400"
//                                                 className="rounded-lg border border-primary-100 overflow-hidden shadow-sm"
//                                             >
//                                                 <div className="flex flex-col bg-primary-50/5">
//                                                     <VISSecondarySection
//                                                         title="Profile Risks"
//                                                         defaultOpen={true}
//                                                         icon={Info}
//                                                         headerBg="bg-amber-50/50"
//                                                         headerFg="text-amber-900 font-semibold"
//                                                         borderLeft="border-amber-400"
//                                                     >
//                                                         <div className="py-4 px-4 bg-white/40">
//                                                             {gynaeRisks.length > 0 ? (
//                                                                 <div className="flex flex-wrap gap-2">
//                                                                     {gynaeRisks.map((risk, index) => (
//                                                                         <div key={index} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-white text-amber-900 border border-amber-200 text-xs font-medium shadow-sm">
//                                                                             <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
//                                                                             <span>{risk}</span>
//                                                                         </div>
//                                                                     ))}
//                                                                 </div>
//                                                             ) : (
//                                                                 <div className="p-2 text-secondary italic text-sm text-center">No profile risks identified</div>
//                                                             )}
//                                                         </div>
//                                                     </VISSecondarySection>
//                                                     <GynaeMedicalHistoryOverview renderMode="accordion" />
//                                                 </div>
//                                             </VISPrimarySection>
//                                         </div>
//                                     )}

//                                     {/* ANC Tab — accordion list */}
//                                     {activeTab === "anc" && patientDetailsStore.hasActivePregnancy && (
//                                         <div className="flex flex-col gap-1 p-4 lg:p-6 bg-slate-50/50 min-h-full">
//                                             {accordionItems.map((item, idx) => {
//                                                 const isOpen = !!expandedItems[item.key];
//                                                 const Icon = item.icon;
//                                                 return (
//                                                     <div key={idx} className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200">
//                                                         <div
//                                                             className="py-2 px-4 flex items-center justify-between cursor-pointer group transition-all duration-200"
//                                                             onClick={() => toggleItem(item.key)}
//                                                         >
//                                                             <div className="flex items-center gap-3">
//                                                                 <div className={cn(
//                                                                     "size-6 flex items-center justify-center rounded-lg shadow-sm border transition-all duration-200",
//                                                                     isOpen
//                                                                         ? cn(item.dotColor, "border-transparent text-white")
//                                                                         : "bg-white border-slate-100 text-slate-400 group-hover:bg-slate-50"
//                                                                 )}>
//                                                                     <Icon className="size-3.5" />
//                                                                 </div>
//                                                                 <span className={cn(
//                                                                     "text-[10px] font-black tracking-widest uppercase transition-all duration-200",
//                                                                     isOpen ? item.labelColor : "text-slate-400"
//                                                                 )}>
//                                                                     {item.title}
//                                                                 </span>
//                                                             </div>
//                                                             <div className="flex items-center gap-2">
//                                                                 <div className={cn(
//                                                                     "min-w-4 h-4 px-1 flex items-center justify-center rounded-full text-[9px] font-black shadow-inner transition-colors",
//                                                                     isOpen ? "bg-white text-slate-800 border border-slate-200" : cn(item.dotColor, "text-white")
//                                                                 )}>
//                                                                     {item.count}
//                                                                 </div>
//                                                                 <div className="text-slate-300 group-hover:text-slate-500 transition-colors">
//                                                                     {isOpen
//                                                                         ? <ChevronDown className="size-3.5" strokeWidth={3} />
//                                                                         : <ChevronRight className="size-3.5" strokeWidth={3} />}
//                                                                 </div>
//                                                             </div>
//                                                         </div>
//                                                         {isOpen && item.content}
//                                                     </div>
//                                                 );
//                                             })}
//                                         </div>
//                                     )}

//                                     {/* Investigations Tab */}
//                                     {activeTab === "reports" && (
//                                         <div className="p-4 lg:p-6">
//                                             <LabTestScanReport />
//                                         </div>
//                                     )}
//                                 </div>
//                             </div>
//                         </>
//                     );
//                 }}
//             </Observer>
//         </AdminContainer>
//     );
// }

import { PatientOverviewPage } from "./patient-overview/patient-overview-page";
export default function Page() {
    return <PatientOverviewPage />;
}