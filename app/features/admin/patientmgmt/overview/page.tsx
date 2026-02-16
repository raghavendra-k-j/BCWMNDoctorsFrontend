import { AdminContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { LabTestScanReport } from "./medical-records";
import { GynaeMedicalHistoryOverview } from "./gynae-medicalhistory";
import { MedicalHistoryOverview } from "./medical-history";
import { ObstetricHistoryOverview } from "./obstetric-history-overview";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/ui/components/accordion/accordion";
import { AncPncVisitRisksOverview } from "./anc-pnc-view";
import {
    DetailPanelCard,
    DetailPanelTitle,
} from "@/features/shared/components/card/detail-panel-card";
import { usePatientDetailsStore } from "../details/context";
import { Observer } from "mobx-react-lite";
import { AlertCircle, Baby, AlertTriangle, Info } from "lucide-react";
import { RhFactor } from "@/domain/common/models/rh-factor";
import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { pregnancyNamespace, obstetricHistoryNamespace } from "@/i18n/namespaces";
import { CurrentPregnancyStore } from "@/features/admin/patientmgmt/currentpregnancy/store";
import { ObstetricHistoryStore } from "@/features/common/obs-history/pregnancyoutcome/store";
import { formatDate } from "@/core/utils/date-fmt";

export default function PatientOverviewPage() {
    const { t } = useTranslation([pregnancyNamespace, obstetricHistoryNamespace]);
    const patientDetailsStore = usePatientDetailsStore();
    const patientId = patientDetailsStore.patientId;

    const pregStore = useMemo(() => new CurrentPregnancyStore({ t }), [t]);
    const obsStore = useMemo(() => new ObstetricHistoryStore({ t }), [t]);

    useEffect(() => {
        if (patientId) {
            pregStore.loadPregnancyData(patientId);
            obsStore.loadObstetricHistory(patientId);
        }
    }, [patientId, pregStore, obsStore]);

    return (
        /* Entire screen scrollable via AdminContainer */
        <AdminContainer scrollable={true} className="p-4 lg:p-6 flex flex-col gap-6 h-full " >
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

                    return (
                        <>
                            {/* Gynae Risk Summary Section */}
                            <DetailPanelCard
                                className="flex flex-col">
                                <AdminContainer scrollable={true}>
                                    <Accordion type="single" collapsible className="w-full">
                                        <AccordionItem value="gynae-risk-summary" className="border-none">
                                            <AccordionTrigger className="px-4 py-3 hover:no-underline bg-primary-50/20">
                                                <DetailPanelTitle>Gynae Risk Summary</DetailPanelTitle>
                                            </AccordionTrigger>
                                            <AccordionContent className="p-0">
                                                <div className="p-4 border-t flex flex-col gap-6">
                                                    <Accordion type="multiple" defaultValue={["profile-risks"]} className="w-full flex flex-col gap-4">
                                                        <AccordionItem value="profile-risks" className="border rounded-lg bg-card overflow-hidden">
                                                            <AccordionTrigger className="px-4 py-3 hover:no-underline bg-muted/30">
                                                                <div className="flex items-center justify-between w-full pr-2">
                                                                    <DetailPanelTitle>Profile Risks</DetailPanelTitle>
                                                                    
                                                                </div>
                                                            </AccordionTrigger>
                                                            <AccordionContent className="p-3 border-t bg-background">
                                                                {gynaeRisks.length > 0 ? (
                                                                    <div className="flex flex-wrap gap-2">
                                                                        {gynaeRisks.map((risk, index) => (
                                                                            <div key={index} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-amber-50 text-amber-900 border border-amber-200 text-xs font-medium">
                                                                                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                                                                                <span>{risk}</span>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                ) : (
                                                                    <div className="p-2 text-secondary italic text-sm text-center">No profile risks identified</div>
                                                                )}
                                                            </AccordionContent>
                                                        </AccordionItem>
                                                        <AccordionItem value="medical-records" className="border rounded-lg bg-card overflow-hidden">
                                                            <AccordionTrigger className="px-4 py-3 hover:no-underline bg-muted/30">
                                                                <DetailPanelTitle>Medical Records</DetailPanelTitle>
                                                            </AccordionTrigger>
                                                            <AccordionContent className="p-4 border-t bg-background">
                                                                <GynaeMedicalHistoryOverview />
                                                            </AccordionContent>
                                                        </AccordionItem>
                                                    </Accordion>
                                                </div>
                                            </AccordionContent>
                                        </AccordionItem>
                                    </Accordion>
                                </AdminContainer>
                            </DetailPanelCard>

                            {patientDetailsStore.hasActivePregnancy && (

                                <DetailPanelCard className=" flex flex-col">
                                    <AdminContainer scrollable={true}>
                                        <Accordion type="single" collapsible className="w-full">
                                            <AccordionItem value="anc-risk-summary" className="border-none">
                                                <AccordionTrigger className="px-4 py-3 hover:no-underline bg-primary-50/20">
                                                    <div className="flex items-center justify-between w-full pr-6">
                                                        <div className="flex items-center gap-4">
                                                            <div className="flex items-center gap-2">

                                                                <DetailPanelTitle>ANC Risk Summary</DetailPanelTitle>
                                                            </div>

                                                        </div>
                                                        <div className="flex flex-col sm:flex-row items-end sm:items-center gap-2">
                                                            <div className="flex items-center gap-2 text-[11px] bg-blue-50/80 px-2 py-1 rounded-md border border-blue-200/50 shadow-sm">
                                                                <span className="text-blue-600 font-bold uppercase">LMP:</span>
                                                                <span className="font-bold text-slate-700">
                                                                    {pregStore.lmpDate?.value instanceof Date
                                                                        ? formatDate(pregStore.lmpDate.value)
                                                                        : pregStore.lmpDate?.value || "-"}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center gap-2 text-[11px] bg-green-50/80 px-2 py-1 rounded-md border border-green-200/50 shadow-sm">
                                                                <span className="text-green-600 font-bold uppercase">EDD:</span>
                                                                <span className="font-bold text-slate-700">
                                                                    {pregStore.eddDate?.value instanceof Date
                                                                        ? formatDate(pregStore.eddDate.value)
                                                                        : pregStore.eddDate?.value || "-"}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center gap-2 text-[11px] bg-purple-50/80 px-2 py-1 rounded-md border border-purple-200/50 shadow-sm">
                                                                <span className="text-purple-600 font-bold uppercase">Scan EDD:</span>
                                                                <span className="font-bold text-slate-700">
                                                                    {pregStore.scanEddDate?.value instanceof Date
                                                                        ? formatDate(pregStore.scanEddDate.value)
                                                                        : pregStore.scanEddDate?.value || "-"}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </AccordionTrigger>
                                                <AccordionContent className="p-0">
                                                    <div className="p-4 border-t flex flex-col gap-6">
                                                        <Accordion type="multiple" defaultValue={["profile-risks", "obstetric-history"]} className="w-full flex flex-col gap-4">

                                                            {/* Profile Risks Accordion */}
                                                            <AccordionItem value="profile-risks" className="border rounded-lg bg-card overflow-hidden">
                                                                <AccordionTrigger className="px-4 py-3 hover:no-underline bg-muted/30">
                                                                    <div className="flex items-center justify-between w-full pr-2">
                                                                        <DetailPanelTitle>Profile Risks</DetailPanelTitle>
                                                                        
                                                                    </div>
                                                                </AccordionTrigger>
                                                                <AccordionContent className="p-3 border-t bg-background">
                                                                    {pregnancyRisks.length > 0 ? (
                                                                        <div className="flex flex-wrap gap-2">
                                                                            {pregnancyRisks.map((risk, index) => {
                                                                                let riskClass = "bg-amber-50 text-amber-900 border-amber-200";
                                                                                let iconColor = "text-amber-600";
                                                                                if (risk.includes("Rh")) {
                                                                                    riskClass = "bg-red-50 text-red-900 border-red-200";
                                                                                    iconColor = "text-red-600";
                                                                                }
                                                                                return (
                                                                                    <div key={index} className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-medium ${riskClass}`}>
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
                                                                </AccordionContent>
                                                            </AccordionItem>

                                                            {/* Obstetric History Accordion */}
                                                            <AccordionItem value="obstetric-history" className="border rounded-lg bg-card overflow-hidden">
                                                                <AccordionTrigger className="px-4 py-3 hover:no-underline bg-muted/30">
                                                                    <DetailPanelTitle>Obstetric History & Summary</DetailPanelTitle>
                                                                </AccordionTrigger>
                                                                <AccordionContent className="p-4 border-t bg-background">
                                                                    <ObstetricHistoryOverview />
                                                                </AccordionContent>
                                                            </AccordionItem>

                                                            {/* Medical Records Accordion */}
                                                            <AccordionItem value="medical-records" className="border rounded-lg bg-card overflow-hidden">
                                                                <AccordionTrigger className="px-4 py-3 hover:no-underline bg-muted/30">
                                                                    <DetailPanelTitle>Medical Records</DetailPanelTitle>
                                                                </AccordionTrigger>
                                                                <AccordionContent className="p-4 border-t bg-background">
                                                                    <MedicalHistoryOverview visitCategories={[VisitInternalCategory.ANC_PNC]} />
                                                                </AccordionContent>
                                                            </AccordionItem>

                                                            {/* ANC Visit-wise Risks Accordion */}
                                                            <AccordionItem value="anc-visit-risks" className="border rounded-lg bg-card overflow-hidden">
                                                                <AccordionTrigger className="px-4 py-3 hover:no-underline bg-muted/30">
                                                                    <DetailPanelTitle>ANC Visit-wise Risks</DetailPanelTitle>
                                                                </AccordionTrigger>
                                                                <AccordionContent className="p-0 border-t bg-background">
                                                                    <AncPncVisitRisksOverview />
                                                                </AccordionContent>
                                                            </AccordionItem>
                                                        </Accordion>
                                                    </div>
                                                </AccordionContent>
                                            </AccordionItem>
                                        </Accordion>
                                    </AdminContainer>
                                </DetailPanelCard>

                            )}
                        </>
                    );

                }}
            </Observer>
            <LabTestScanReport />
        </AdminContainer>
    );
}
