"use client";

import { useEffect, } from "react";
import {
    AlertTriangle,
    History,
    Scissors,
    Users,
    User,
    AlertCircle,
    AlertCircle as AlertIcon,
    Baby,
    ClipboardList,
} from "lucide-react";
import { observer, useLocalObservable } from "mobx-react-lite";
import { ProfileRiskTags } from "./profile-risk-tags";
import { ObstetricHistoryOverview } from "../obstetric-history-overview";
import { usePatientOverviewStore } from "../store";
import { AncPncVisitRisksOverview } from "../anc-pnc-view";
import { MedicalHistorySection, MedicalHistoryRecordCount } from "../medical-history";
// MedicalHistoryCategory import removed to avoid build errors during UI development
import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { AncAccordionItem, type AccordionItemConfig } from "./anc-accordion-item";
import { fetchAllConsultations } from "../../consultationform/services";

interface AncAccordionListProps {
    patientId: string;
    pregnancyRisks: string[];
    expandedItems: Record<string, boolean>;
    onToggleItem: (key: string) => void;
}

export const AncAccordionList = observer(({
    patientId,
    pregnancyRisks,
    expandedItems,
    onToggleItem,
}: AncAccordionListProps) => {
    const ancVisitCategories = [VisitInternalCategory.ANC_PNC];
    const overviewStore = usePatientOverviewStore();

    const visitHistory = overviewStore.overviewData?.visitHistory || [];
    const riskVisits = visitHistory.filter(
        (record) => record.risks && record.risks.trim() !== ""
    );
    const ancVisitRiskCountValue = riskVisits.length;
    const ancPastMedicalHistoryCount = (overviewStore.overviewData?.medHisMap?.["ANC-Past-Medical-History"] || []).length;
    const ancFamilyHistoryCount = (overviewStore.overviewData?.medHisMap?.["ANC-Family-history"] || []).length;

    const AncVisitRiskCount = observer(() => {
        if (overviewStore.isLoading) return <span className="opacity-50 animate-pulse">...</span>;
        return <>{ancVisitRiskCountValue}</>;
    });

    const ObstetricHistoryRiskCount = observer(() => {
        if (overviewStore.isLoading) return <span className="opacity-50 animate-pulse">...</span>;
        return <>{overviewStore.obstetricHistory.length}</>;
    });
    const accordionItems: AccordionItemConfig[] = [
        ...(overviewStore.obstetricHistory.length > 0 || overviewStore.isLoading ? [{
            title: "OBSTETRIC HISTORY RISKS",
            key: "obs",
            count: (
                <ObstetricHistoryRiskCount />
            ),
            icon: Baby,
            dotColor: "bg-emerald-500",
            labelColor: "text-emerald-600",
            content: (
                <div className="bg-white border-t border-slate-50">
                    <ObstetricHistoryOverview />
                </div>
            ),
        }] : []),
        ...(ancPastMedicalHistoryCount > 0 || overviewStore.isLoading ? [{
            title: "PAST MEDICAL HISTORY",
            key: "past_medical",
            count: (
                <MedicalHistoryRecordCount
                    backendKeys={["ANC-Past-Medical-History"]}
                />
            ),
            icon: History,
            dotColor: "bg-blue-500",
            labelColor: "text-blue-600",
            content: (
                <div className="bg-white border-t border-slate-50">
                    <MedicalHistorySection
                        title="Past Medical History"
                        icon={History}
                        headerBg="bg-blue-50/30"
                        headerFg="text-blue-900"
                        backendKeys={["ANC-Past-Medical-History"]}
                        renderMode="flat"
                    />
                </div>
            ),
        }] : []),
        ...(ancFamilyHistoryCount > 0 || overviewStore.isLoading ? [{
            title: "FAMILY HISTORY",
            key: "family",
            count: (
                <MedicalHistoryRecordCount
                    backendKeys={["ANC-Family-history"]}
                />
            ),
            icon: Users,
            dotColor: "bg-green-500",
            labelColor: "text-green-600",
            content: (
                <div className="bg-white border-t border-slate-50">
                    <MedicalHistorySection
                        title="Family History"
                        icon={Users}
                        headerBg="bg-emerald-50/30"
                        headerFg="text-emerald-900"
                        backendKeys={["ANC-Family-history"]}
                        renderMode="flat"
                    />
                </div>
            ),
        }] : []),
        ...(ancVisitRiskCountValue > 0 || overviewStore.isLoading ? [{
            title: "ANC VISIT-WISE RISKS",
            key: "visit",
            count: (
                <AncVisitRiskCount />
            ),
            icon: ClipboardList,
            dotColor: "bg-indigo-500",
            labelColor: "text-indigo-600",
            content: (
                <div className="bg-white border-t border-slate-50">
                    <AncPncVisitRisksOverview />
                </div>
            ),
        }] : []),
        ...((overviewStore.overviewData?.medHisMap?.["ANC-Surgical-History"]?.length ?? 0) > 0 || overviewStore.isLoading ? [{
            title: "SURGICAL HISTORY",
            key: "surgical",
            count: (
                <MedicalHistoryRecordCount
                    backendKeys={["ANC-Surgical-History"]}
                />
            ),
            icon: Scissors,
            dotColor: "bg-purple-500",
            labelColor: "text-purple-600",
            content: (
                <div className="bg-white border-t border-slate-50">
                    <MedicalHistorySection
                        title="Surgical History"
                        icon={Scissors}
                        headerBg="bg-purple-50/30"
                        headerFg="text-purple-900"
                        backendKeys={["ANC-Surgical-History"]}
                        renderMode="flat"
                    />
                </div>
            ),
        }] : []),
        ...((overviewStore.overviewData?.medHisMap?.["ANC-Personal-history"]?.length ?? 0) > 0 || overviewStore.isLoading ? [{
            title: "PERSONAL HISTORY",
            key: "personal",
            count: (
                <MedicalHistoryRecordCount
                    backendKeys={["ANC-Personal-history"]}
                />
            ),
            icon: User,
            dotColor: "bg-orange-500",
            labelColor: "text-orange-600",
            content: (
                <div className="bg-white border-t border-slate-50">
                    <MedicalHistorySection
                        title="Personal History"
                        icon={User}
                        headerBg="bg-orange-50/30"
                        headerFg="text-orange-900"
                        backendKeys={["ANC-Personal-history"]}
                        renderMode="flat"
                    />
                </div>
            ),
        }] : []),
        ...((overviewStore.overviewData?.medHisMap?.["ANC-Drug-Allergies"]?.length ?? 0) > 0 || overviewStore.isLoading ? [{
            title: "DRUG ALLERGIES",
            key: "allergies",
            count: (
                <MedicalHistoryRecordCount
                    backendKeys={["ANC-Drug-Allergies"]}
                />
            ),
            icon: AlertTriangle,
            dotColor: "bg-amber-500",
            labelColor: "text-amber-600",
            content: (
                <div className="bg-white border-t border-slate-50">
                    <MedicalHistorySection
                        title="Drug Allergies"
                        icon={AlertTriangle}
                        headerBg="bg-rose-50/30"
                        headerFg="text-rose-900"
                        backendKeys={["ANC-Drug-Allergies"]}
                        renderMode="flat"
                    />
                </div>
            ),
        }] : [])
    ];

    return (
        <div className="flex flex-col h-full bg-slate-50/50 overflow-hidden">
            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-2 lg:p-4">
                <div className="flex flex-col gap-2 lg:gap-3">
                    {accordionItems.map((item) => (
                        <AncAccordionItem
                            key={item.key}
                            item={item}
                            isOpen={!!expandedItems[item.key]}
                            onToggle={() => onToggleItem(item.key)}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
});






// {
//     title: "SURGICAL HISTORY",
//     key: "surgical",
//     count: (
//         <MedicalHistoryRecordCount
//             patientId={patientId}
//             visitCategories={ancVisitCategories}
//             medicalHistoryCategory={"SURGICAL_HISTORY"}
//         />
//     ),
//     icon: Scissors,
//     dotColor: "bg-purple-500",
//     labelColor: "text-purple-600",
//     content: (
//         <div className="bg-white border-t border-slate-50">
//             <MedicalHistoryOverview
//                 visitCategories={ancVisitCategories}
//                 renderMode="flat"
//                 categoryLimit={["SURGICAL_HISTORY"]}
//             />
//         </div>
//     ),
// },
// {
//     title: "PERSONAL HISTORY",
//     key: "personal",
//     count: (
//         <MedicalHistoryRecordCount
//             patientId={patientId}
//             visitCategories={ancVisitCategories}
//             medicalHistoryCategory={"PERSONAL_HISTORY"}
//         />
//     ),
//     icon: User,
//     dotColor: "bg-orange-500",
//     labelColor: "text-orange-600",
//     content: (
//         <div className="bg-white border-t border-slate-50">
//             <MedicalHistoryOverview
//                 visitCategories={ancVisitCategories}
//                 renderMode="flat"
//                 categoryLimit={["PERSONAL_HISTORY"]}
//             />
//         </div>
//     ),
// },
// {
//     title: "DRUG ALLERGIES",
//     key: "allergies",
//     count: (
//         <MedicalHistoryRecordCount
//             patientId={patientId}
//             visitCategories={ancVisitCategories}
//             medicalHistoryCategory={"DRUG_ALLERGIES"}
//         />
//     ),
//     icon: AlertTriangle,
//     dotColor: "bg-amber-500",
//     labelColor: "text-amber-600",
//     content: (
//         <div className="bg-white border-t border-slate-50">
//             <MedicalHistoryOverview
//                 visitCategories={ancVisitCategories}
//                 renderMode="flat"
//                 categoryLimit={["DRUG_ALLERGIES"]}
//             />
//         </div>
//     ),
// },