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
import { ObstetricHistoryOverview, getProcessedComplications } from "../obstetric-history-overview";
import { getObstetricHistory } from "@/features/common/obs-history/api/services/services";
import { AncPncVisitRisksOverview } from "../anc-pnc-view";
import { MedicalHistoryOverview, MedicalHistoryRecordCount } from "../medical-history";
import { MedicalHistoryCategory } from "@/domain/medical-history/models/medical-history-master";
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
    const AncVisitRiskCount = observer(({
        patientId,
    }: {
        patientId: string;
    }) => {
        const store = useLocalObservable(() => ({
            count: 0,
            loaded: false,

            async load() {
                const res = await fetchAllConsultations(
                    patientId,
                    VisitInternalCategory.ANC_PNC.value
                );

                if (res.isData()) {
                    const filtered = res
                        .getData()
                        .filter(v => v.risks && v.risks.trim() !== "");

                    this.count = filtered.length;
                } else {
                    this.count = 0;
                }

                this.loaded = true;
            },
        }));

        useEffect(() => {
            if (patientId) store.load();
        }, [patientId, store]);

        if (!store.loaded) return <span className="opacity-50 animate-pulse">...</span>;
        return <>{store.count}</>;
    });

    const ObstetricHistoryRiskCount = observer(({
        patientId,
    }: {
        patientId: string;
    }) => {
        const store = useLocalObservable(() => ({
            count: 0,
            loaded: false,

            async load() {
                const res = await getObstetricHistory(patientId);

                if (res.isData()) {
                    let totalRisks = 0;
                    res.getData().forEach((row: any) => {
                        const comps = getProcessedComplications(row.risks, row.remarks, row);
                        totalRisks += comps.length;
                    });
                    this.count = totalRisks;
                } else {
                    this.count = 0;
                }

                this.loaded = true;
            },
        }));

        useEffect(() => {
            if (patientId) store.load();
        }, [patientId, store]);

        if (!store.loaded) return <span className="opacity-50 animate-pulse">...</span>;
        return <>{store.count}</>;
    });
    const accordionItems: AccordionItemConfig[] = [
        {
            title: "OBSTETRIC HISTORY RISKS",
            key: "obs",
            count: (
                <ObstetricHistoryRiskCount patientId={patientId} />
            ),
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
            count: (
                <AncVisitRiskCount patientId={patientId} />
            ),
            icon: ClipboardList,
            dotColor: "bg-indigo-500",
            labelColor: "text-indigo-600",
            content: (
                <div className="bg-white border-t border-slate-50">
                    <AncPncVisitRisksOverview />
                </div>
            ),
        }
    ];

    return (
        <div className="flex flex-col h-full bg-slate-50/50 overflow-hidden">
            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-4 lg:p-6">
                <div className="max-w-6xl mx-auto flex flex-col gap-6">
                    <div className="flex flex-col gap-3">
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
        </div>
    );
});