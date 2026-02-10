import { Clock } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { ApptDetails } from "../components/visit-info-sidebar/appt-details";
import { VISComment, VISDataItem, VISPrimarySection, VISSecondarySection, VISSidebar } from "../components/visit-info-sidebar/sidebar";
import { useConsultationFormStore } from "./context";
import { CalendarDays, FileText, Stethoscope } from "lucide-react";
import { formatDate, formatTime } from '@/core/utils/date-fmt';
import { formatHashedId } from '@/domain/common/utils/format-hashed-id';

//#region Helper Components

// Displays a loading spinner with a message
function LoadingState() {
    return (
        <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
            <div className="animate-pulse flex flex-col items-center gap-3">
                <Clock className="size-8 text-secondary opacity-60" />
                <p className="text-sm text-secondary">Loading previous visit details...</p>
            </div>
        </div>
    );
}

//#endregion

//#region Sub-Components for Each Section

// Visit Details Section
function VisitDetailsSection({ data }: { data: any }) {
    return (
        <div className="flex flex-col gap-3 py-4">
            <VISDataItem
                label="Visit Number"
                value={formatHashedId(data.visitId?.toString() || "")}
            />

            <div className="grid grid-cols-2 gap-3">
                <VISDataItem
                    label="Date"
                    value={data.visitDate ? formatDate(data.visitDate) : "-"}
                />
                <VISDataItem
                    label="Time"
                    value={data.visitTime || "-"}
                />
            </div>

            <div className="grid grid-cols-2 gap-3">
                <VISDataItem
                    label="Seen By"
                    value={data.seenBy || "-"}
                />
                <VISDataItem
                    label="Visit Category"
                    value={data.visitCategory || "-"}
                />
            </div>

            <VISDataItem
                label="Visit Type"
                value={data.consultationMode || "-"}
            />
        </div>
    );
}

// Complaints and Symptoms Section
function ComplaintsSymptomsSection({ data }: { data: any }) {
    return (
        <div className="flex flex-col gap-3 py-4">
            <VISDataItem
                label="Chief Complaints"
                value={data.complaints || "-"}
            />

            <VISDataItem
                label="Symptoms"
                value={data.symptoms || "-"}
            />
        </div>
    );
}

//#endregion

//#region Previous Visit Information Component

function PreviousVisitInformation() {
    const store = useConsultationFormStore();

    return (
        <Observer>
            {() => {
                // Get previous visit data from the consultations list
                const lastVisitId = store.lastVisitId;
                const previousVisit = lastVisitId
                    ? store.allConsultations.find(c => c.visitId === lastVisitId)
                    : null;

                // Hide entire section if no previous visit
                if (!lastVisitId || !previousVisit) {
                    return null;
                }

                // Show loading state if data is not loaded yet
                if (store.loadState.isLoading) {
                    return (
                        <VISPrimarySection
                            title="Last Visit Information"
                            defaultOpen={true}
                            icon={FileText}
                            expandCollapseAll={true}
                            headerBg="bg-purple-50/50"
                            headerIconBg="bg-purple-100"
                            headerFg="text-purple-700"
                            borderLeft="border-purple-300"
                        >
                            <LoadingState />
                        </VISPrimarySection>
                    );
                }

                // Show previous visit data
                return (
                    <VISPrimarySection
                        title="Last Visit Information"
                        defaultOpen={true}
                        icon={FileText}
                        expandCollapseAll={true}
                        headerBg="bg-purple-50/50"
                        headerIconBg="bg-purple-100"
                        headerFg="text-purple-700"
                        borderLeft="border-purple-300"
                    >
                        <VISSecondarySection
                            title="Visit Details"
                            defaultOpen={true}
                            icon={CalendarDays}
                            headerBg="bg-blue-50/50"
                            headerFg="text-sky-700"
                            borderLeft="border-sky-300"
                        >
                            <VisitDetailsSection data={previousVisit} />
                        </VISSecondarySection>

                        <VISSecondarySection
                            title="Complaints and Symptoms"
                            defaultOpen={true}
                            icon={Stethoscope}
                            headerBg="bg-indigo-50/50"
                            headerFg="text-indigo-700"
                            borderLeft="border-indigo-300"
                        >
                            <ComplaintsSymptomsSection data={previousVisit} />
                        </VISSecondarySection>
                    </VISPrimarySection>
                );
            }}
        </Observer>
    );
}

//#endregion

export function ConsultationSidebar() {
    return (
        <VISSidebar>
            <ApptDetails />
            <PreviousVisitInformation />
        </VISSidebar>
    );
}
