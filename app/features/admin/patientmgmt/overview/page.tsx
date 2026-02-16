import { AdminContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { LabTestScanReport } from "./medical-records";
import { GynaeMedicalHistoryOverview } from "./gynae-medicalhistory";
import { MedicalHistoryOverview } from "./medical-history";
import { CurrentPregnancyOverview } from "./current-pregnancy-overview";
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
import { AlertCircle } from "lucide-react";
import { RhFactor } from "@/domain/common/models/rh-factor";
import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";

export default function PatientOverviewPage() {
    const patientDetailsStore = usePatientDetailsStore();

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
                                                                <DetailPanelTitle>Profile Risks</DetailPanelTitle>
                                                            </AccordionTrigger>
                                                            <AccordionContent className="p-4 border-t bg-background">
                                                                {gynaeRisks.length > 0 ? (
                                                                    <div className="flex flex-col gap-3">
                                                                        <div className="text-sm font-medium text-destructive mb-1 italic underline">Gynae Risks Identified:</div>
                                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                                            {gynaeRisks.map((risk, index) => (
                                                                                <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-destructive/5 border border-destructive/20 text-destructive font-bold text-sm">
                                                                                    <AlertCircle className="w-4 h-4 shrink-0 text-destructive" />
                                                                                    <span>{risk}</span>
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    </div>
                                                                ) : (
                                                                    <div className="p-2 text-secondary italic text-center">No profile risks identified</div>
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
                                                    <DetailPanelTitle>ANC Risk Summary</DetailPanelTitle>
                                                </AccordionTrigger>
                                                <AccordionContent className="p-0">
                                                    <div className="p-4 border-t flex flex-col gap-6">
                                                        <Accordion type="multiple" defaultValue={["profile-risks", "current-pregnancy"]} className="w-full flex flex-col gap-4">
                                                            {/* Current Pregnancy Details Accordion */}
                                                            <AccordionItem value="current-pregnancy" className="border rounded-lg bg-card overflow-hidden">
                                                                <AccordionTrigger className="px-4 py-3 hover:no-underline bg-muted/30">
                                                                    <DetailPanelTitle>Current Pregnancy Details</DetailPanelTitle>
                                                                </AccordionTrigger>
                                                                <AccordionContent className="p-4 border-t bg-background">
                                                                    <CurrentPregnancyOverview />
                                                                </AccordionContent>
                                                            </AccordionItem>

                                                            {/* Profile Risks Accordion */}
                                                            <AccordionItem value="profile-risks" className="border rounded-lg bg-card overflow-hidden">
                                                                <AccordionTrigger className="px-4 py-3 hover:no-underline bg-muted/30">
                                                                    <DetailPanelTitle>Profile Risks</DetailPanelTitle>
                                                                </AccordionTrigger>
                                                                <AccordionContent className="p-4 border-t bg-background">
                                                                    {pregnancyRisks.length > 0 ? (
                                                                        <div className="flex flex-col gap-3">
                                                                            <div className="text-sm font-medium text-destructive mb-1 italic underline">Active Pregnancy Risks Identified:</div>
                                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                                                {pregnancyRisks.map((risk, index) => (
                                                                                    <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-destructive/5 border border-destructive/20 text-destructive font-bold text-sm">
                                                                                        <AlertCircle className="w-4 h-4 shrink-0 text-destructive" />
                                                                                        <span>{risk}</span>
                                                                                    </div>
                                                                                ))}
                                                                            </div>
                                                                        </div>
                                                                    ) : (
                                                                        <div className="p-2 text-secondary italic text-center">No profile risks identified</div>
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
