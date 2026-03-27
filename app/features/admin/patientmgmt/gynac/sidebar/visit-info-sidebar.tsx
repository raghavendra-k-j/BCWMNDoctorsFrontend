
import { Clock, Microscope, Pill } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { ApptDetails } from "../../components/visit-info-sidebar/appt-details";
import { VISComment, VISDataItem, VISPrimarySection, VISSecondarySection, VISSidebar } from "../../components/visit-info-sidebar/sidebar";
import { usegyaneStore } from "../gynaecological-visit-form/context";
import { CalendarDays, FileText, HeartPulse, History, MoreHorizontal } from "lucide-react";
import { formatDate, formatTimeFromString } from '@/core/utils/date-fmt';
import { formatHashedId } from '@/domain/common/utils/format-hashed-id';
import type { VisitDetailsResponse } from "../../api/index/gynac-model-schema";
import { gynecologyNamespace, visitHistoryNamespace } from "@/i18n/namespaces";
import { useTranslation } from "react-i18next";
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
function VisitDetailsSection({ data }: { data: VisitDetailsResponse }) {
    const { t } = useTranslation(gynecologyNamespace);

    const header = data.visitHeaderEntity;
    const gynae = data.gynaecologyEntity;

    return (
        <div className="flex flex-col gap-3 py-4">
            <VISDataItem
                label={t("visit.details.number")}
                value={formatHashedId(header?.visitId?.toString() || "")}
            />

            <div className="grid grid-cols-2 gap-3">
                <VISDataItem
                    label="Date"
                    value={header?.visitDate ? formatDate(new Date(header.visitDate)) : "-"}
                />
                <VISDataItem
                    label="Time"
                    value={formatTimeFromString(header?.visitTime)}
                />
            </div>

            <VISDataItem
                label="Seen By"
                value={header?.doctorName || "-"}
            />

            <div className="grid grid-cols-2 gap-3">
                <VISDataItem
                    label="Clinical Category"
                    value={header?.visitCategory || "-"}
                />
                <VISDataItem
                    label="Consultation Mode"
                    value={header?.consultationMode || "-"}
                />
            </div>

            <VISDataItem
                label="Branch"
                value={header?.branchName || "-"}
            />

            <VISDataItem
                label="Comments"
                value={gynae?.presentComplaints || ""}
            />

            <VISDataItem
                label="Doctor Private Notes"
                value={header?.doctorPrivateNotes || ""}
            />
        </div>
    );
}

// Cervical Cancer Screening Section
function CervicalScreeningSection({ data }: { data: VisitDetailsResponse }) {
    const gynae = data.gynaecologyEntity;
    const screeningDone = gynae?.cervicalScreeningDone === "Yes";
    const hasScreeningType = !!gynae?.cervicalScreeningType;

    return (
        <div className="flex flex-col gap-3 py-4">
            {/* Always show screening done */}
            <VISDataItem
                label="Screening Done"
                value={gynae?.cervicalScreeningDone || "-"}
            />

            {/* Show type only if screening is done */}
            {screeningDone && (
                <VISDataItem
                    label="Screening Type"
                    value={gynae?.cervicalScreeningType || "-"}
                />
            )}

            {/* Show date and result only if screening is done AND type is selected */}
            {screeningDone && hasScreeningType && (
                <>
                    <VISDataItem
                        label="Last Date"
                        value={gynae?.cervicalScreeningDate ? formatDate(new Date(gynae.cervicalScreeningDate)) : "-"}
                    />

                    <VISDataItem
                        label="Result"
                        value={gynae?.cervicalScreeningResult || "-"}
                    />
                </>
            )}
        </div>
    );
}

// Menstrual Details Section
function MenstrualDetailsSection({ data }: { data: VisitDetailsResponse }) {
    const gynae = data.gynaecologyEntity;
    const menstrualStatus = gynae?.menstrualStatus;

    // Determine which fields to show based on menstrual status
    const isReproductive = menstrualStatus === "Reproductive";
    const isPostMenarche = menstrualStatus === "Post Menarche";
    const showMenstrualDetails = isReproductive || isPostMenarche;
    const showParaContraception = isReproductive || isPostMenarche;

    return (
        <div className="flex flex-col gap-3 py-4">
            {/* Always show menstrual status */}
            <VISDataItem
                label="Menstrual Status"
                value={menstrualStatus || "-"}
            />

            {/* Show detailed patterns only for Reproductive or post Menarche */}
            {showMenstrualDetails && (
                <>
                    <div className="grid grid-cols-2 gap-3">
                        <VISDataItem
                            label="Pattern"
                            value={gynae?.menstrualPattern || "-"}
                        />
                        <VISDataItem
                            label="Menarche Age"
                            value={gynae?.menarche?.toString() || "-"}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <VISDataItem
                            label="Flow"
                            value={gynae?.flow || "-"}
                        />
                        <VISDataItem
                            label="Cycle Length"
                            value={gynae?.cycleLength?.toString() || "-"}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <VISDataItem
                            label="Bleeding Duration"
                            value={gynae?.bleedingDuration?.toString() || "-"}
                        />
                        <VISDataItem
                            label="Pain with Periods"
                            value={gynae?.painWithPeriods || "-"}
                        />
                        {(gynae?.painDuration && Array.isArray(gynae.painDuration) && gynae.painDuration.length > 0) && (
                            <VISDataItem
                                label="Pain Duration"
                                value={gynae.painDuration.join(", ")}
                            />
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <VISDataItem
                            label="Intermenstrual Bleeding"
                            value={gynae?.interMenstrualSpotting ? "Yes" : "No"}
                        />
                        <VISDataItem
                            label="Postcoital Bleeding"
                            value={gynae?.postcoitalBleeding ? "Yes" : "No"}
                        />
                    </div>
                </>
            )}

            {/* LMP only for Reproductive */}
            {isReproductive && (
                <VISDataItem
                    label="LMP"
                    value={gynae?.lmp ? formatDate(new Date(gynae.lmp)) : "-"}
                />
            )}

            {/* Para and Contraception for Reproductive or post Menarche */}
            {showParaContraception && (
                <div className="grid grid-cols-2 gap-3">
                    <VISDataItem
                        label="Para"
                        value={gynae?.para?.toString() || "-"}
                    />
                    <VISDataItem
                        label="Contraception"
                        value={gynae?.contraception || "-"}
                    />
                </div>
            )}

            {/* Menopause Year only for post Menarche */}
            {isPostMenarche && (
                <VISDataItem
                    label="Menopause Year"
                    value={gynae?.menopauseAttainedYear || "-"}
                />
            )}
        </div>
    );
}

// Other Details Section
function OtherDetailsSection({ data }: { data: VisitDetailsResponse }) {
    const gynae = data.gynaecologyEntity;

    return (
        <div className="flex flex-col gap-3 py-4">
            <VISDataItem
                label="Micturition"
                value={(gynae?.micturition && Array.isArray(gynae.micturition)) ? gynae.micturition.join(", ") : "-"}
            />

            <VISComment
                text={gynae?.micturitionComments || ""}
            />

            <VISDataItem
                label="Bowels"
                value={gynae?.bowels || "-"}
            />

            <VISComment
                text={gynae?.bowelsComments || ""}
            />

            <VISDataItem
                label="Weight Changes"
                value={gynae?.weightChanges || "-"}
            />

            <VISComment
                text={gynae?.weightChangeComments || ""}
            />
        </div>
    );
}



//InvestigationsSection
function InvestigationsSection({ data }: { data: VisitDetailsResponse }) {
    const investigations = data.investigationHistoryEntity || [];

    if (investigations.length === 0) {
        return (
            <div className="flex flex-col gap-3 py-4">
                <VISDataItem label="Labs" value="-" />
                <VISDataItem label="Scans" value="-" />
            </div>
        );
    }

    // Combine all tests and scans from the array
    const allLabs = investigations
        .map((inv: any) => inv.test)
        .filter((val: string) => val && val.trim() !== '')
        .join(', ') || '-';

    const allScans = investigations
        .map((inv: any) => inv.scans)
        .filter((val: string) => val && val.trim() !== '')
        .join(', ') || '-';

    return (
        <div className="flex flex-col gap-3 py-4">
            <VISDataItem
                label="Labs"
                value={allLabs}
            />

            <VISDataItem
                label="Scans"
                value={allScans}
            />
        </div>
    );
}

//PrescriptionSection
function PrescriptionSection({ data }: { data: VisitDetailsResponse }) {
    const prescriptions = data.prescriptionDetailsEntities || [];

    if (prescriptions.length === 0) {
        return (
            <div className="flex flex-col gap-3 py-4">
                <VISDataItem label="Medicine Name" value="-" />
            </div>
        );
    }

    // Combine all medicine names from the array
    const allMeds = prescriptions
        .map((p: any) => p.medName?.toUpperCase() || "")
        .filter((val: string) => val && val.trim() !== '')
        .join(', ') || '-';

    return (
        <div className="flex flex-col gap-3 py-4">
            <VISDataItem
                label="Medicine Name"
                value={allMeds}
            />
        </div>
    );
}
//#endregion

//#region Last Visit Information Component

function LastVisitInformation() {
    const store = usegyaneStore();

    return (
        <Observer>
            {() => {
                const loadState = store.previousVisitLoadState;
                const prevData = store.previousVisitData;

                // Hide entire section if no previous visit (not loading, no data)
                if (!loadState.isLoading && !prevData) {
                    return null;
                }

                // Show loading state
                if (loadState.isLoading) {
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
                            <LoadingState />
                        </VISPrimarySection>
                    );
                }

                // Show previous visit data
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
                            <VisitDetailsSection data={prevData} />
                        </VISSecondarySection>

                        <VISSecondarySection
                            title="Cervical Cancer Screening"
                            defaultOpen={true}
                            icon={HeartPulse}
                            headerBg="bg-pink-50/50"
                            headerFg="text-pink-700"
                            borderLeft="border-pink-300"
                        >
                            <CervicalScreeningSection data={prevData} />
                        </VISSecondarySection>

                        <VISSecondarySection
                            title="Menstrual Details"
                            defaultOpen={true}
                            icon={CalendarDays}
                            headerBg="bg-indigo-50/50"
                            headerFg="text-indigo-700"
                            borderLeft="border-indigo-300"
                        >
                            <MenstrualDetailsSection data={prevData} />
                        </VISSecondarySection>

                        <VISSecondarySection
                            title="Other Details"
                            defaultOpen={true}
                            icon={MoreHorizontal}
                            headerBg="bg-emerald-50/50"
                            headerFg="text-emerald-700"
                            borderLeft="border-emerald-300"
                        >
                            <OtherDetailsSection data={prevData} />
                        </VISSecondarySection>
                        <VISSecondarySection
                            title="Investigations"
                            defaultOpen={true}
                            icon={Microscope}
                            headerBg="bg-blue-50/50"
                            headerFg="text-blue-700"
                            borderLeft="border-blue-300"
                        >
                            <InvestigationsSection data={prevData} />
                        </VISSecondarySection>
                        <VISSecondarySection
                            title="Prescriptions"
                            defaultOpen={true}
                            icon={Pill}
                            headerBg="bg-blue-50/50"
                            headerFg="text-blue-700"
                            borderLeft="border-blue-300"
                        >
                            <PrescriptionSection data={prevData} />
                        </VISSecondarySection>
                    </VISPrimarySection>
                );
            }}
        </Observer>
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
