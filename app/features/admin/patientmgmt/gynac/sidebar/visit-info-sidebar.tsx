
import { CalendarDays, FileText, HeartPulse, History, MoreHorizontal } from "lucide-react";
import { ApptDetails } from "../../components/visit-info-sidebar/appt-details";
import { VISPrimarySection, VISSecondarySection, VISSidebar } from "../../components/visit-info-sidebar/sidebar";

//#region Last Visit Information Component

function LastVisitInformation() {
    return (
        <VISPrimarySection
            title="Last Visit Information"
            defaultOpen={true}
            icon={History}
            expandCollapseAll={true}
            headerBg="bg-purple-50/50"
            headerIconBg="bg-purple-100"
            headerFg="text-purple-700"
            borderLeft="border-purple-300"
        >
            <VISSecondarySection
                title="Visit Details"
                defaultOpen={true}
                icon={FileText}
                headerBg="bg-blue-50/50"
                headerFg="text-sky-700"
                borderLeft="border-sky-300"
            >
                <div className="p-2 text-sm text-secondary">
                    Visit details content
                </div>
            </VISSecondarySection>

            <VISSecondarySection
                title="Cervical Cancer Screening"
                defaultOpen={true}
                icon={HeartPulse}
                headerBg="bg-pink-50/50"
                headerFg="text-pink-700"
                borderLeft="border-pink-300"
            >
                <div className="p-2 text-sm text-secondary">
                    Cervical cancer screening content
                </div>
            </VISSecondarySection>

            <VISSecondarySection
                title="Menstrual Details"
                defaultOpen={true}
                icon={CalendarDays}
                headerBg="bg-indigo-50/50"
                headerFg="text-indigo-700"
                borderLeft="border-indigo-300"
            >
                <div className="p-2 text-sm text-secondary">
                    Menstrual details content
                </div>
            </VISSecondarySection>

            <VISSecondarySection
                title="Other Details"
                defaultOpen={true}
                icon={MoreHorizontal}
                headerBg="bg-emerald-50/50"
                headerFg="text-emerald-700"
                borderLeft="border-emerald-300"
            >
                <div className="p-2 text-sm text-secondary">
                    Other details content
                </div>
            </VISSecondarySection>
        </VISPrimarySection>
    );
}

//#endregion

export function VisitInfoSidebar() {
    return (
        <VISSidebar>
            <ApptDetails />
            <LastVisitInformation />
        </VISSidebar>
    );
}
