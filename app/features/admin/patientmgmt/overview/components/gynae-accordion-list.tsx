"use client";

import {
    AlertTriangle,
    History,
    Scissors,
    Users,
    User,
} from "lucide-react";
import { observer } from "mobx-react-lite";
import { MedicalHistorySection, MedicalHistoryRecordCount } from "../medical-history";
import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { AncAccordionItem, type AccordionItemConfig } from "./anc-accordion-item";
import { usePatientOverviewStore } from "../store";

interface GynaeAccordionListProps {
    patientId: string;
    expandedItems: Record<string, boolean>;
    onToggleItem: (key: string) => void;
}

export const GynaeAccordionList = observer(({
    patientId,
    expandedItems,
    onToggleItem,
}: GynaeAccordionListProps) => {
    const gynaeVisitCategories = [VisitInternalCategory.GYNAE];
    const overviewStore = usePatientOverviewStore();

    const medHistory = overviewStore.overviewData?.medHisMap;
    
    const accordionItems: AccordionItemConfig[] = [
        ...(((medHistory?.["Gynae-Past-Medical-History"]?.length ?? 0) + (medHistory?.["Gynae-Past-Medical-history"]?.length ?? 0)) > 0 || overviewStore.isLoading ? [{
            title: "PAST MEDICAL HISTORY",
            key: "past_medical",
            count: (
                <MedicalHistoryRecordCount
                    backendKeys={["Gynae-Past-Medical-History", "Gynae-Past-Medical-history"]}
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
                        backendKeys={["Gynae-Past-Medical-History", "Gynae-Past-Medical-history"]}
                        renderMode="flat"
                    />
                </div>
            ),
        }] : []),
        ...(((medHistory?.["Gynae-Surgical-History"]?.length ?? 0) + (medHistory?.["Gynae-Surgical-history"]?.length ?? 0)) > 0 || overviewStore.isLoading ? [{
            title: "SURGICAL HISTORY",
            key: "surgical",
            count: (
                <MedicalHistoryRecordCount
                    backendKeys={["Gynae-Surgical-History", "Gynae-Surgical-history"]}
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
                        backendKeys={["Gynae-Surgical-History", "Gynae-Surgical-history"]}
                        renderMode="flat"
                    />
                </div>
            ),
        }] : []),
        ...(((medHistory?.["Gynae-Family-History"]?.length ?? 0) + (medHistory?.["Gynae-Family-history"]?.length ?? 0)) > 0 || overviewStore.isLoading ? [{
            title: "FAMILY HISTORY",
            key: "family",
            count: (
                <MedicalHistoryRecordCount
                    backendKeys={["Gynae-Family-History", "Gynae-Family-history"]}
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
                        backendKeys={["Gynae-Family-History", "Gynae-Family-history"]}
                        renderMode="flat"
                    />
                </div>
            ),
        }] : []),
        ...(((medHistory?.["Gynae-Personal-history"]?.length ?? 0) + (medHistory?.["Gynae-Personal-History"]?.length ?? 0) + (medHistory?.["Gynae-Peronal-history"]?.length ?? 0)) > 0 || overviewStore.isLoading ? [{
            title: "PERSONAL HISTORY",
            key: "personal",
            count: (
                <MedicalHistoryRecordCount
                    backendKeys={["Gynae-Personal-history", "Gynae-Personal-History", "Gynae-Peronal-history"]}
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
                        backendKeys={["Gynae-Personal-history", "Gynae-Personal-History", "Gynae-Peronal-history"]}
                        renderMode="flat"
                    />
                </div>
            ),
        }] : []),
        ...((medHistory?.["Gynae-Drug-Allergies"]?.length ?? 0) > 0 || overviewStore.isLoading ? [{
            title: "DRUG ALLERGIES",
            key: "allergies",
            count: (
                <MedicalHistoryRecordCount
                    backendKeys={["Gynae-Drug-Allergies"]}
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
                        backendKeys={["Gynae-Drug-Allergies"]}
                        renderMode="flat"
                    />
                </div>
            ),
        }] : []),
    ];

    return (
        <div className="flex flex-col h-full bg-slate-50/50 overflow-hidden">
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
