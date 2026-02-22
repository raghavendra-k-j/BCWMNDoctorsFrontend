import { AlertTriangle, Info } from "lucide-react";
import { GynaeMedicalHistoryOverview } from "../gynae-medicalhistory";
import { ProfileRiskTags } from "./profile-risk-tags";
import { VISPrimarySection, VISSecondarySection } from "@/features/admin/patientmgmt/components/visit-info-sidebar/sidebar";

interface GynaeTabProps {
    gynaeRisks: string[];
}

export function GynaeTab({ gynaeRisks }: GynaeTabProps) {
    return (
        <div className="p-4 lg:p-6">
            <VISPrimarySection
                title="Gynae Risk Summary"
                defaultOpen={true}
                icon={AlertTriangle}
                headerBg="bg-primary-50"
                headerIconBg="bg-primary-100"
                headerFg="text-primary-700 font-bold"
                borderLeft="border-primary-400"
                className="rounded-lg border border-primary-100 overflow-hidden shadow-sm"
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
                            <ProfileRiskTags risks={gynaeRisks} />
                        </div>
                    </VISSecondarySection>
                    <GynaeMedicalHistoryOverview renderMode="accordion" />
                </div>
            </VISPrimarySection>
        </div>
    );
}