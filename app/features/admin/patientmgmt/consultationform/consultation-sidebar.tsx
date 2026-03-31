import { formatDate, formatTime, formatTimeFromString } from '@/core/utils/date-fmt';
import { formatHashedId } from '@/domain/common/utils/format-hashed-id';
import { Activity, CalendarDays, Clock, FileText, Stethoscope, TestTube, Pill, ChevronRight, Calendar, User, ClipboardList, MessageSquare } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Observer, observer } from "mobx-react-lite";
import { ApptDetails } from "../components/visit-info-sidebar/appt-details";
import { VISComment, VISDataItem, VISPrimarySection, VISSecondarySection, VISSidebar } from "../components/visit-info-sidebar/sidebar";
import { useConsultationFormStore } from "./context";
import type { ConsultationFormStore } from "./store";

//#region Helper Components

// Displays a loading spinner with a message
function LoadingState() {
    const { t } = useTranslation("visithistory");
    return (
        <div className="flex flex-col items-center justify-center py-8 px-4 text-center">
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-8 text-center space-y-3">
                <Activity className="h-8 w-8 animate-pulse text-green-500" />
                <p className="text-sm font-medium">{t("loading.previous.visit.details")}</p>
            </div>
        </div>
    );
}

//#endregion

//#region Sub-Components for Each Section

// Visit Details Section
function VisitDetailsSection({ data }: { data: any }) {
    const store = useConsultationFormStore();
    const { t } = useTranslation("visithistory");

    // Resolve branch name from branchId using branchStore
    const branchName = (() => {
        if (!data.branchId) return "-";
        const branch = store.branchStore.branchOptions.find(
            (b) => Number(b.branchId) === data.branchId
        );
        return branch ? branch.name : `-`;
    })();

    return (
        <div className="flex flex-col gap-3 py-4">


            <div className="grid grid-cols-3 gap-3">
                <VISDataItem
                    label={t("visit.number")}
                    value={formatHashedId(data.visitId?.toString() || "")}
                />
                <VISDataItem
                    label={t("date")}
                    value={data.visitDate ? formatDate(data.visitDate) : "-"}
                />
                <VISDataItem
                    label={t("time")}
                    value={formatTimeFromString(data.visitTime)}
                />

            </div>

            <div className="grid grid-cols-2 gap-3">
                <VISDataItem
                    label={t("seen.by")}
                    value={data.doctorName || "-"}
                />

            </div>

            <div className="grid grid-cols-2 gap-3">
                <VISDataItem
                    label="Branch"
                    value={branchName}
                />
                <VISDataItem
                    label="Consultation Mode"
                    value={data.consultationMode || "-"}
                />
                <VISDataItem
                    label={t("visit.category")}
                    value={data.visitCategory || "-"}
                />

            </div>
        </div>
    );
}

// Complaints and Symptoms Section
function ComplaintsSymptomsSection({ data }: { data: any }) {
    const { t } = useTranslation("visithistory");
    return (
        <div className="flex flex-col gap-3 py-4">
            <VISDataItem
                label={t("presenting.complaints")}
                value={data.complaints || "-"}
            />
            <VISDataItem
                label={t("symptoms")}
                value={data.symptoms || "-"}
            />
        </div>
    );
}

// Clinical Assessment Section
function ClinicalAssessmentSection({ data }: { data: any }) {
    const { t } = useTranslation("visithistory");
    return (
        <div className="flex flex-col gap-3 py-4">
            <VISDataItem
                label={t("diagnosis")}
                value={data.diagnosis || "-"}
            />

            <VISDataItem
                label={t("risks")}
                value={data.risks || "-"}
            />

            <div className="flex flex-col gap-1">
                <span className="text-sm text-secondary">{t("plan.of.management")}</span>
                <VISComment
                    text={data.planOfManagement || ""}
                />
            </div>

            <div className="flex flex-col gap-1">
                <span className="text-sm text-secondary">{t("doctor.private.notes")}</span>
                <VISComment
                    text={data.doctorPrivateNotes || ""}

                />
            </div>
        </div>
    );
}

// Labs and Scans Section
function LabsScansSection({ data }: { data: any }) {
    const { t } = useTranslation("visithistory");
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
                label={t("lab.tests")}
                value={labs}
            />

            <VISDataItem
                label={t("scans.imaging")}
                value={scans}
            />
        </div>
    );
}

// Prescriptions Section
function PrescriptionsSection({ data }: { data: any }) {
    const { t } = useTranslation("visithistory");
    const meds = data.prescriptions
        ?.map((p: any) => p.medName)
        .filter((name: string) => !!name && name.trim() !== "")
        .join(", ") || "-";

    return (
        <div className="flex flex-col gap-3 py-4">
            <VISDataItem
                label={t("medicine.name")}
                value={meds}
            />
        </div>
    );
}

//#endregion

//#region Previous Visit Information Component

function PreviousVisitInformation() {
    const store = useConsultationFormStore();
    const { t } = useTranslation("visithistory");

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
                            title={t("last.visit.information")}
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
                        title={t("last.visit.information")}
                        defaultOpen={true}
                        icon={FileText}
                        expandCollapseAll={true}
                        headerBg="bg-purple-50/50"
                        headerIconBg="bg-purple-100"
                        headerFg="text-purple-700"
                        borderLeft="border-purple-300"
                    >
                        <VISSecondarySection
                            title={t("visit.details")}
                            defaultOpen={true}
                            icon={CalendarDays}
                            headerBg="bg-blue-50/50"
                            headerFg="text-sky-700"
                            borderLeft="border-sky-300"
                        >
                            <VisitDetailsSection data={prevData} />
                        </VISSecondarySection>

                        <VISSecondarySection
                            title={t("complaints.and.symptoms")}
                            defaultOpen={true}
                            icon={Stethoscope}
                            headerBg="bg-orange-50/50"
                            headerFg="text-orange-700"
                            borderLeft="border-orange-300"
                        >
                            <ComplaintsSymptomsSection data={prevData} />
                        </VISSecondarySection>

                        <VISSecondarySection
                            title={t("clinical.assessment")}
                            defaultOpen={true}
                            icon={Activity}
                            headerBg="bg-teal-50/50"
                            headerFg="text-teal-700"
                            borderLeft="border-teal-300"
                        >
                            <ClinicalAssessmentSection data={prevData} />
                        </VISSecondarySection>

                        <VISSecondarySection
                            title={t("labs.scans")}
                            defaultOpen={true}
                            icon={TestTube}
                            headerBg="bg-indigo-50/50"
                            headerFg="text-indigo-700"
                            borderLeft="border-indigo-300"
                        >
                            <LabsScansSection data={prevData} />
                        </VISSecondarySection>

                        <VISSecondarySection
                            title={t("prescriptions")}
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
