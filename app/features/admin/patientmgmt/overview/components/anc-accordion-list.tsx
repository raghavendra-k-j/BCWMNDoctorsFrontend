import {
    AlertCircle, Baby, AlertTriangle,
    History, Scissors, Users, User, ClipboardList,
} from "lucide-react";
import { ObstetricHistoryOverview } from "../obstetric-history-overview";
import { AncPncVisitRisksOverview } from "../anc-pnc-view";
import { ProfileRiskTags } from "./profile-risk-tags";
import { AncAccordionItem, type AccordionItemConfig } from "./anc-accordion-item";
import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { MedicalHistoryCategory } from "@/domain/medical-history/models/medical-history-master";
import { MedicalHistoryOverview, MedicalHistoryRecordCount } from "../medical-history";

interface AncAccordionListProps {
    patientId: string;
    pregnancyRisks: string[];
    expandedItems: Record<string, boolean>;
    onToggleItem: (key: string) => void;
}

export function AncAccordionList({
    patientId,
    pregnancyRisks,
    expandedItems,
    onToggleItem,
}: AncAccordionListProps) {
    const ancVisitCategories = [VisitInternalCategory.ANC_PNC];

    const accordionItems: AccordionItemConfig[] = [
        {
            title: "PROFILE RISKS",
            key: "profile",
            count: pregnancyRisks.length,
            icon: AlertCircle,
            dotColor: "bg-blue-500",
            labelColor: "text-blue-600",
            content: (
                <div className="px-4 py-3 bg-white border-t border-slate-50">
                    <ProfileRiskTags risks={pregnancyRisks} />
                </div>
            ),
        },
        {
            title: "OBSTETRIC HISTORY RISKS",
            key: "obs",
            count: 2,
            icon: Baby,
            dotColor: "bg-emerald-500",
            labelColor: "text-emerald-600",
            content: (
                <div className="bg-white border-t border-slate-50">
                    <ObstetricHistoryOverview />
                </div>
            ),
        },
        {
            title: "PAST MEDICAL HISTORY",
            key: "past_medical",
            count: (
                <MedicalHistoryRecordCount
                    patientId={patientId}
                    visitCategories={ancVisitCategories}
                    medicalHistoryCategory={MedicalHistoryCategory.PAST_MEDICAL_HISTORY}
                />
            ),
            icon: History,
            dotColor: "bg-blue-500",
            labelColor: "text-blue-600",
            content: (
                <div className="bg-white border-t border-slate-50">
                    <MedicalHistoryOverview
                        visitCategories={ancVisitCategories}
                        renderMode="flat"
                        categoryLimit={[MedicalHistoryCategory.PAST_MEDICAL_HISTORY.value]}
                    />
                </div>
            ),
        },
        {
            title: "SURGICAL HISTORY",
            key: "surgical",
            count: (
                <MedicalHistoryRecordCount
                    patientId={patientId}
                    visitCategories={ancVisitCategories}
                    medicalHistoryCategory={MedicalHistoryCategory.SURGICAL_HISTORY}
                />
            ),
            icon: Scissors,
            dotColor: "bg-purple-500",
            labelColor: "text-purple-600",
            content: (
                <div className="bg-white border-t border-slate-50">
                    <MedicalHistoryOverview
                        visitCategories={ancVisitCategories}
                        renderMode="flat"
                        categoryLimit={[MedicalHistoryCategory.SURGICAL_HISTORY.value]}
                    />
                </div>
            ),
        },
        {
            title: "FAMILY HISTORY",
            key: "family",
            count: (
                <MedicalHistoryRecordCount
                    patientId={patientId}
                    visitCategories={ancVisitCategories}
                    medicalHistoryCategory={MedicalHistoryCategory.FAMILY_HISTORY}
                />
            ),
            icon: Users,
            dotColor: "bg-green-500",
            labelColor: "text-green-600",
            content: (
                <div className="bg-white border-t border-slate-50">
                    <MedicalHistoryOverview
                        visitCategories={ancVisitCategories}
                        renderMode="flat"
                        categoryLimit={[MedicalHistoryCategory.FAMILY_HISTORY.value]}
                    />
                </div>
            ),
        },
        {
            title: "PERSONAL HISTORY",
            key: "personal",
            count: (
                <MedicalHistoryRecordCount
                    patientId={patientId}
                    visitCategories={ancVisitCategories}
                    medicalHistoryCategory={MedicalHistoryCategory.PERSONAL_HISTORY}
                />
            ),
            icon: User,
            dotColor: "bg-orange-500",
            labelColor: "text-orange-600",
            content: (
                <div className="bg-white border-t border-slate-50">
                    <MedicalHistoryOverview
                        visitCategories={ancVisitCategories}
                        renderMode="flat"
                        categoryLimit={[MedicalHistoryCategory.PERSONAL_HISTORY.value]}
                    />
                </div>
            ),
        },
        {
            title: "DRUG ALLERGIES",
            key: "allergies",
            count: (
                <MedicalHistoryRecordCount
                    patientId={patientId}
                    visitCategories={ancVisitCategories}
                    medicalHistoryCategory={MedicalHistoryCategory.DRUG_ALLERGIES}
                />
            ),
            icon: AlertTriangle,
            dotColor: "bg-amber-500",
            labelColor: "text-amber-600",
            content: (
                <div className="bg-white border-t border-slate-50">
                    <MedicalHistoryOverview
                        visitCategories={ancVisitCategories}
                        renderMode="flat"
                        categoryLimit={[MedicalHistoryCategory.DRUG_ALLERGIES.value]}
                    />
                </div>
            ),
        },
        {
            title: "ANC VISIT-WISE RISKS",
            key: "visit",
            count: 4,
            icon: ClipboardList,
            dotColor: "bg-indigo-500",
            labelColor: "text-indigo-600",
            content: (
                <div className="bg-white border-t border-slate-50">
                    <AncPncVisitRisksOverview />
                </div>
            ),
        },
    ];

    return (
        <div className="flex flex-col gap-1 px-3 py-2 lg:px-4 lg:py-3 bg-slate-50/50 min-h-full">
            {accordionItems.map((item) => (
                <AncAccordionItem
                    key={item.key}
                    item={item}
                    isOpen={!!expandedItems[item.key]}
                    onToggle={() => onToggleItem(item.key)}
                />
            ))}
        </div>
    );
}