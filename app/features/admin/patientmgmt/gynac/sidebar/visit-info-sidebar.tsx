
import { Clock, Microscope, Pill, CheckCircle2, Copy } from "lucide-react";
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
import { Button } from "@/ui/components/button";
import { TooltipView } from "@/ui/components/tooltip/tooltip";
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

function AutoFillButton({ onClick, title = "Auto-fill from previous visit" }: { onClick: () => void, title?: string }) {
    return (
        <TooltipView
            trigger={
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-7 text-primary hover:text-primary hover:bg-primary-50"
                    onClick={onClick}
                >
                    <Copy className="size-3.5" />
                </Button>
            }
            content={title}
        />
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


            <div className="grid grid-cols-3 gap-3">
                <VISDataItem
                    label={t("visit.details.number")}
                    value={formatHashedId(header?.visitId?.toString() || "")}
                />
                <VISDataItem
                    label={t("visit.details.date")}
                    value={header?.visitDate ? formatDate(new Date(header.visitDate)) : "-"}
                />
                <VISDataItem
                    label={t("visit.details.time")}
                    value={formatTimeFromString(header?.visitTime)}
                />
            </div>

            <VISDataItem
                label={t("visit.details.seen.by")}
                value={header?.doctorName || "-"}
            />

            <div className="grid grid-cols-2 gap-3">
                <VISDataItem
                    label={t("visit.details.branch")}
                    value={header?.branchName || "-"}
                />
                <VISDataItem
                    label={t("visit.details.consultation.mode")}
                    value={header?.consultationMode || "-"}
                />
                <VISDataItem
                    label={t("visit.details.category")}
                    value={header?.visitCategory || "-"}
                />

            </div>



            <VISDataItem
                label={t("present.complaint.label")}
                value={gynae?.presentComplaints || ""}
            />

            <VISDataItem
                label={t("visit.details.doctor_private_notes")}
                value={header?.doctorPrivateNotes || ""}
            />
        </div>
    );
}

// Cervical Cancer Screening Section
function CervicalScreeningSection({ data }: { data: VisitDetailsResponse }) {
    const { t } = useTranslation(gynecologyNamespace);
    const gynae = data.gynaecologyEntity;
    const screeningDone = gynae?.cervicalScreeningDone === "Yes";
    const hasScreeningType = !!gynae?.cervicalScreeningType;

    return (
        <div className="grid grid-cols-2 gap-3 py-4">
            {/* Always show screening done */}
            <VISDataItem
                label={t("cervical.screening.done")}
                value={gynae?.cervicalScreeningDone || "-"}
            />

            {/* Show type only if screening is done */}
            {screeningDone && (
                <VISDataItem
                    label={t("cervical.screening.type")}
                    value={gynae?.cervicalScreeningType || "-"}
                />
            )}

            {/* Show date and result only if screening is done AND type is selected */}
            {screeningDone && hasScreeningType && (
                <>
                    <VISDataItem
                        label={t("cervical.screening.date.last")}
                        value={gynae?.cervicalScreeningDate ? formatDate(new Date(gynae.cervicalScreeningDate)) : "-"}
                    />

                    <VISDataItem
                        label={t("cervical.screening.result")}
                        value={gynae?.cervicalScreeningResult || "-"}
                    />
                </>
            )}
        </div>
    );
}

// Menstrual Details Section
function MenstrualDetailsSection({ data }: { data: VisitDetailsResponse }) {
    const { t } = useTranslation(gynecologyNamespace);
    const gynae = data.gynaecologyEntity;
    const menstrualStatus = gynae?.menstrualStatus;

    // Determine which fields to show based on menstrual status
    const isReproductive = menstrualStatus === "Reproductive";
    const isPostMenarche = menstrualStatus === "Post Menopausal";
    const showMenstrualDetails = isReproductive || isPostMenarche;
    const showParaContraception = isReproductive || isPostMenarche;

    return (
        <div className="flex flex-col gap-3 py-4">
            {/* Always show menstrual status */}
            <VISDataItem
                label={t("menstrual.details.status")}
                value={menstrualStatus || "-"}
            />

            {/* Show detailed patterns only for Reproductive or Post Menopausal */}
            {showMenstrualDetails && (
                <>
                    <div className="grid grid-cols-2 gap-3">
                        <VISDataItem
                            label={t("menstrual.details.pattern")}
                            value={gynae?.menstrualPattern || "-"}
                        />
                        <VISDataItem
                            label={t("menstrual.details.menarche.age")}
                            value={gynae?.menarche?.toString() || "-"}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <VISDataItem
                            label={t("menstrual.details.flow")}
                            value={gynae?.flow || "-"}
                        />
                        <VISDataItem
                            label={t("menstrual.details.cycle.length")}
                            value={gynae?.cycleLength?.toString() || "-"}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <VISDataItem
                            label={t("menstrual.details.bleeding.duration")}
                            value={gynae?.bleedingDuration?.toString() || "-"}
                        />
                        <VISDataItem
                            label={t("menstrual.details.pain.present")}
                            value={gynae?.painWithPeriods || "-"}
                        />
                        {(gynae?.painDuration && Array.isArray(gynae.painDuration) && gynae.painDuration.length > 0) && (
                            <VISDataItem
                                label={t("menstrual.details.pain.duration")}
                                value={gynae.painDuration.join(", ")}
                            />
                        )}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <VISDataItem
                            label={t("menstrual.details.inter.menstrual.bleeding")}
                            value={gynae?.interMenstrualSpotting ? "Yes" : "No"}
                        />
                        <VISDataItem
                            label={t("menstrual.details.post.coital.bleeding")}
                            value={gynae?.postcoitalBleeding ? "Yes" : "No"}
                        />
                    </div>
                </>
            )}

            {/* LMP only for Reproductive */}
            {isReproductive && (
                <VISDataItem
                    label={t("menstrual.details.lmp")}
                    value={gynae?.lmp ? formatDate(new Date(gynae.lmp)) : "-"}
                />
            )}

            {/* Para and Contraception for Reproductive or Post Menopausal */}
            {showParaContraception && (
                <div className="grid grid-cols-2 gap-3">
                    <VISDataItem
                        label={t("menstrual.details.para")}
                        value={gynae?.para?.toString() || "-"}
                    />
                    <VISDataItem
                        label={t("menstrual.details.contraception")}
                        value={gynae?.contraception || "-"}
                    />
                </div>
            )}

            {/* Menopause Year only for Post Menopausal */}
            {isPostMenarche && (
                <VISDataItem
                    label={t("menstrual.details.menopause.year")}
                    value={gynae?.menopauseAttainedYear || "-"}
                />
            )}
        </div>
    );
}

// Other Details Section
function OtherDetailsSection({ data }: { data: VisitDetailsResponse }) {
    const { t } = useTranslation(gynecologyNamespace);
    const gynae = data.gynaecologyEntity;

    return (
        <div className="flex flex-col gap-3 py-4">
            <VISDataItem
                label={t("other.details.micturition.label")}
                value={(gynae?.micturition && Array.isArray(gynae.micturition)) ? gynae.micturition.join(", ") : "-"}
            />

            <VISComment
                text={gynae?.micturitionComments || ""}
            />

            <VISDataItem
                label={t("other.details.bowels.label")}
                value={gynae?.bowels || "-"}
            />

            <VISComment
                text={gynae?.bowelsComments || ""}
            />

            <VISDataItem
                label={t("other.details.weight.change.recent")}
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
    const { t } = useTranslation(gynecologyNamespace);
    const investigations = data.investigationHistoryEntity || [];

    if (investigations.length === 0) {
        return (
            <div className="flex flex-col gap-3 py-4">
                <VISDataItem label={t("table.labs")} value="-" />
                <VISDataItem label={t("table.scans")} value="-" />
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
                label={t("table.labs")}
                value={allLabs}
            />

            <VISDataItem
                label={t("table.scans")}
                value={allScans}
            />
        </div>
    );
}

//PrescriptionSection
function PrescriptionSection({ data }: { data: VisitDetailsResponse }) {
    const { t } = useTranslation(gynecologyNamespace);
    const prescriptions = data.prescriptionDetailsEntities || [];

    if (prescriptions.length === 0) {
        return (
            <div className="flex flex-col gap-3 py-4">
                <VISDataItem label={t("management.prescriptions.medicine_name")} value="-" />
            </div>
        );
    }

    // Combine all medicine names from the array
    const allMeds = prescriptions
        .map((p: any) => p.medName || "")
        .filter((val: string) => val && val.trim() !== '')
        .join(', ') || '-';

    return (
        <div className="flex flex-col gap-3 py-4">
            <VISDataItem
                label={t("management.prescriptions.medicine_name")}
                value={allMeds}
            />
        </div>
    );
}
//#endregion

//#region Last Visit Information Component

function LastVisitInformation() {
    const store = usegyaneStore();
    const { t } = useTranslation(gynecologyNamespace);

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
                            title={t("table.records.last_visit")}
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
                        title={t("table.records.last_visit")}
                        defaultOpen={true}
                        icon={History}
                        expandCollapseAll={true}
                        headerBg="bg-purple-50/50"
                        headerIconBg="bg-purple-100"
                        headerFg="text-purple-700"
                        borderLeft="border-purple-300"
                        headerAction={
                            !store.isEdit && store.formStore.visitCategory.value !== "Follow-up" && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="h-7 px-2 text-purple-700 border-purple-200 hover:bg-purple-100/50 gap-1.5 bg-white"
                                    onClick={() => store.formStore.autoFillAll()}
                                >
                                    <Copy className="size-3.5" />
                                    <span className="text-[10px] font-bold uppercase tracking-wider">Fetch All</span>
                                </Button>
                            )
                        }
                    >
                        <VISSecondarySection
                            title={t("visit.details.title")}
                            defaultOpen={true}
                            icon={FileText}
                            headerBg="bg-blue-50/50"
                            headerFg="text-sky-700"
                            borderLeft="border-sky-300"
                            headerAction={<AutoFillButton onClick={() => store.formStore.autoFillHOPI()} title="Auto-fill Complaints from previous visit" />}
                        >
                            <VisitDetailsSection data={prevData} />
                        </VISSecondarySection>

                        <VISSecondarySection
                            title={t("cervical.screening.title")}
                            defaultOpen={true}
                            icon={HeartPulse}
                            headerBg="bg-pink-50/50"
                            headerFg="text-pink-700"
                            borderLeft="border-pink-300"
                            headerAction={<AutoFillButton onClick={() => store.formStore.autoFillCervicalScreening()} title="Auto-fill Screening details from previous visit" />}
                        >
                            <CervicalScreeningSection data={prevData} />
                        </VISSecondarySection>

                        <VISSecondarySection
                            title={t("menstrual.details.title")}
                            defaultOpen={true}
                            icon={CalendarDays}
                            headerBg="bg-indigo-50/50"
                            headerFg="text-indigo-700"
                            borderLeft="border-indigo-300"
                            headerAction={<AutoFillButton onClick={() => store.formStore.autoFillMenstrualDetails()} title="Auto-fill Menstrual details from previous visit" />}
                        >
                            <MenstrualDetailsSection data={prevData} />
                        </VISSecondarySection>

                        <VISSecondarySection
                            title={t("other.details.title")}
                            defaultOpen={true}
                            icon={MoreHorizontal}
                            headerBg="bg-emerald-50/50"
                            headerFg="text-emerald-700"
                            borderLeft="border-emerald-300"
                            headerAction={<AutoFillButton onClick={() => store.formStore.autoFillOtherDetails()} title="Auto-fill Other details from previous visit" />}
                        >
                            <OtherDetailsSection data={prevData} />
                        </VISSecondarySection>
                        <VISSecondarySection
                            title={t("management.investigations.title")}
                            defaultOpen={true}
                            icon={Microscope}
                            headerBg="bg-blue-50/50"
                            headerFg="text-blue-700"
                            borderLeft="border-blue-300"
                        >
                            <InvestigationsSection data={prevData} />
                        </VISSecondarySection>
                        <VISSecondarySection
                            title={t("management.prescriptions.title")}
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
