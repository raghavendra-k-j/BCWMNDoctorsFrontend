"use client";

import {
    AlertTriangle,
    History,
    Scissors,
    Users,
    User,
} from "lucide-react";
import { observer } from "mobx-react-lite";
import { MedicalHistoryOverview, MedicalHistoryRecordCount } from "../medical-history";
import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { AncAccordionItem, type AccordionItemConfig } from "./anc-accordion-item";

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

    const accordionItems: AccordionItemConfig[] = [
        {
            title: "PAST MEDICAL HISTORY",
            key: "past_medical",
            count: (
                <MedicalHistoryRecordCount
                    patientId={patientId}
                    visitCategories={gynaeVisitCategories}
                    medicalHistoryCategory={"PAST_MEDICAL_HISTORY"}
                />
            ),
            icon: History,
            dotColor: "bg-blue-500",
            labelColor: "text-blue-600",
            content: (
                <div className="bg-white border-t border-slate-50">
                    <MedicalHistoryOverview
                        visitCategories={gynaeVisitCategories}
                        renderMode="flat"
                        categoryLimit={["PAST_MEDICAL_HISTORY"]}
                    />
                </div>
            ),
        },
        // {
        //     title: "SURGICAL HISTORY",
        //     key: "surgical",
        //     count: (
        //         <MedicalHistoryRecordCount
        //             patientId={patientId}
        //             visitCategories={gynaeVisitCategories}
        //             medicalHistoryCategory={"SURGICAL_HISTORY"}
        //         />
        //     ),
        //     icon: Scissors,
        //     dotColor: "bg-purple-500",
        //     labelColor: "text-purple-600",
        //     content: (
        //         <div className="bg-white border-t border-slate-50">
        //             <MedicalHistoryOverview
        //                 visitCategories={gynaeVisitCategories}
        //                 renderMode="flat"
        //                 categoryLimit={["SURGICAL_HISTORY"]}
        //             />
        //         </div>
        //     ),
        // },
        // {
        //     title: "FAMILY HISTORY",
        //     key: "family",
        //     count: (
        //         <MedicalHistoryRecordCount
        //             patientId={patientId}
        //             visitCategories={gynaeVisitCategories}
        //             medicalHistoryCategory={"FAMILY_HISTORY"}
        //         />
        //     ),
        //     icon: Users,
        //     dotColor: "bg-green-500",
        //     labelColor: "text-green-600",
        //     content: (
        //         <div className="bg-white border-t border-slate-50">
        //             <MedicalHistoryOverview
        //                 visitCategories={gynaeVisitCategories}
        //                 renderMode="flat"
        //                 categoryLimit={["FAMILY_HISTORY"]}
        //             />
        //         </div>
        //     ),
        // },
        {
            title: "PERSONAL HISTORY",
            key: "personal",
            count: (
                <MedicalHistoryRecordCount
                    patientId={patientId}
                    visitCategories={gynaeVisitCategories}
                    medicalHistoryCategory={"PERSONAL_HISTORY"}
                />
            ),
            icon: User,
            dotColor: "bg-orange-500",
            labelColor: "text-orange-600",
            content: (
                <div className="bg-white border-t border-slate-50">
                    <MedicalHistoryOverview
                        visitCategories={gynaeVisitCategories}
                        renderMode="flat"
                        categoryLimit={["PERSONAL_HISTORY"]}
                    />
                </div>
            ),
        },
        // {
        //     title: "DRUG ALLERGIES",
        //     key: "allergies",
        //     count: (
        //         <MedicalHistoryRecordCount
        //             patientId={patientId}
        //             visitCategories={gynaeVisitCategories}
        //             medicalHistoryCategory={"DRUG_ALLERGIES"}
        //         />
        //     ),
        //     icon: AlertTriangle,
        //     dotColor: "bg-amber-500",
        //     labelColor: "text-amber-600",
        //     content: (
        //         <div className="bg-white border-t border-slate-50">
        //             <MedicalHistoryOverview
        //                 visitCategories={gynaeVisitCategories}
        //                 renderMode="flat"
        //                 categoryLimit={["DRUG_ALLERGIES"]}
        //             />
        //         </div>
        //     ),
        // },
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
