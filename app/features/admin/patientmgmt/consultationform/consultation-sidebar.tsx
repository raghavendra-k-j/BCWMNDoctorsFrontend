import { formatDate, formatTime, formatTimeFromString } from '@/core/utils/date-fmt';
import { formatHashedId } from '@/domain/common/utils/format-hashed-id';
import { Activity, CalendarDays, Clock, FileText, Stethoscope, TestTube, Pill } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { ApptDetails } from "../components/visit-info-sidebar/appt-details";
import { VISComment, VISDataItem, VISPrimarySection, VISSecondarySection, VISSidebar } from "../components/visit-info-sidebar/sidebar";
import { useConsultationFormStore } from "./context";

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
                    value={formatTimeFromString(data.visitTime)}
                />
            </div>

            <div className="grid grid-cols-2 gap-3">
                <VISDataItem
                    label="Seen By"
                    value={data.doctorName || "-"}
                />
                <VISDataItem
                    label="Visit Category"
                    value={data.visitCategory || "-"}
                />
            </div>
        </div>
    );
}

// Complaints and Symptoms Section
function ComplaintsSymptomsSection({ data }: { data: any }) {
    return (
        <div className="flex flex-col gap-3 py-4">
            <VISDataItem
                label="Complaints"
                value={data.complaints || "-"}
            />
            <VISDataItem
                label="Symptoms"
                value={data.symptoms || "-"}
            />
        </div>
    );
}

// Clinical Assessment Section
function ClinicalAssessmentSection({ data }: { data: any }) {
    return (
        <div className="flex flex-col gap-3 py-4">
            <VISDataItem
                label="Diagnosis"
                value={data.diagnosis || "-"}
            />

            <VISDataItem
                label="Risks"
                value={data.risks || "-"}
            />

            <div className="flex flex-col gap-1">
                <span className="text-xs text-secondary">Plan of Management</span>
                <VISComment
                    text={data.planOfManagement || ""}
                />
            </div>

            <div className="flex flex-col gap-1">
                <span className="text-xs text-secondary">Doctor Private Notes</span>
                <VISComment
                    text={data.doctorPrivateNotes || ""}
                />
            </div>
        </div>
    );
}

// Labs and Scans Section
function LabsScansSection({ data }: { data: any }) {
    // Extract labs and scans from investigations array
    const labs = data.investigations
        ?.filter((inv: any) => inv.test)
        .map((inv: any) => inv.test)
        .join(', ') || '-';

    const scans = data.investigations
        ?.filter((inv: any) => inv.scans)
        .map((inv: any) => inv.scans)
        .join(', ') || '-';

    return (
        <div className="flex flex-col gap-3 py-4">
            <VISDataItem
                label="Labs"
                value={labs}
            />

            <VISDataItem
                label="Scans"
                value={scans}
            />
        </div>
    );
}

// Prescriptions Section
function PrescriptionsSection({ data }: { data: any }) {
    const meds = data.prescriptions
        ?.map((p: any) => p.medName)
        .filter((name: string) => !!name && name.trim() !== "")
        .join(", ") || "-";

    return (
        <div className="flex flex-col gap-3 py-4">
            <VISDataItem
                label="Medicine Name"
                value={meds}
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
                const loadState = store.previousVisitLoadState;
                const prevData = store.previousVisitData;

                // Hide entire section if no previous visit
                if (!loadState.isLoading && !prevData) {
                    return null;
                }

                // Show loading state
                if (loadState.isLoading) {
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
                            <VisitDetailsSection data={prevData} />
                        </VISSecondarySection>

                        <VISSecondarySection
                            title="Complaints and Symptoms"
                            defaultOpen={true}
                            icon={Stethoscope}
                            headerBg="bg-orange-50/50"
                            headerFg="text-orange-700"
                            borderLeft="border-orange-300"
                        >
                            <ComplaintsSymptomsSection data={prevData} />
                        </VISSecondarySection>

                        <VISSecondarySection
                            title="Clinical Assessment"
                            defaultOpen={true}
                            icon={Activity}
                            headerBg="bg-teal-50/50"
                            headerFg="text-teal-700"
                            borderLeft="border-teal-300"
                        >
                            <ClinicalAssessmentSection data={prevData} />
                        </VISSecondarySection>

                        <VISSecondarySection
                            title="Labs and Scans"
                            defaultOpen={true}
                            icon={TestTube}
                            headerBg="bg-indigo-50/50"
                            headerFg="text-indigo-700"
                            borderLeft="border-indigo-300"
                        >
                            <LabsScansSection data={prevData} />
                        </VISSecondarySection>

                        <VISSecondarySection
                            title="Prescriptions"
                            defaultOpen={true}
                            icon={Pill}
                            headerBg="bg-blue-50/50"
                            headerFg="text-blue-700"
                            borderLeft="border-blue-300"
                        >
                            <PrescriptionsSection data={prevData} />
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
