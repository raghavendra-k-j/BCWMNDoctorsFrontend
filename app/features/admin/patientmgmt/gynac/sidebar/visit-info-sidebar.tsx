import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { cn } from "@/ui/utils/cn";
import dayjs from "dayjs";
import {
    Activity,
    Calendar,
    ClipboardList,
    Clock,
    FileText,
    ShieldCheck,
} from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useState } from "react";
import { useActiveMeetingStore } from "../../components/active-meeting/store";
import { ApptVisitInfoView } from "../../components/appointment-visit-info";
import {
    VISAccordion,
    VISBlock,
    VISBlockAccordion,
    VISCollapsedIcons,
    VISComment,
    VISDataItem,
    VISExpandAllButton,
    VISSectionContent,
    VISSidebar,
    VISSubsection
} from "../../components/visit-info-sidebar";
import type { GynacAddStore } from "../gynaecological-visit-form/stores/gynac-add-store";

const SUBSECTION_KEYS = ["visit-info", "complaint", "screening", "menstrual", "other"];
const BLOCK_KEYS = ["appt-details", "last-visit"];

const COLLAPSED_ICONS = [
    { icon: <Clock className="h-5 w-5 text-indigo-600" />, title: "Appointment Details" },
    { icon: <Calendar className="h-5 w-5 text-blue-600" />, title: "Visit Details" },
    { icon: <FileText className="h-5 w-5 text-orange-600" />, title: "Present Complaint" },
    { icon: <ShieldCheck className="h-5 w-5 text-purple-600" />, title: "Cervical Screening" },
    { icon: <Activity className="h-5 w-5 text-pink-600" />, title: "Menstrual Pattern" },
    { icon: <ClipboardList className="h-5 w-5 text-green-600" />, title: "Other Details" },
];

interface GynacVisitInfoSidebarProps {
    store: GynacAddStore;
}

export function GynacVisitInfoSidebar({ store }: GynacVisitInfoSidebarProps) {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [openBlocks, setOpenBlocks] = useState<string[]>(BLOCK_KEYS);
    const [openSubsections, setOpenSubsections] = useState<string[]>([]);
    const activeMeetingStore = useActiveMeetingStore();

    return (
        <Observer>
            {() => {
                const isFirstVisit = store.visitNumber.value === "1";
                const hasApptDetails = !!activeMeetingStore.optApptDetails;

                const isAllExpanded = openSubsections.length > 0;
                const toggleAll = () => {
                    if (isAllExpanded) {
                        setOpenSubsections([]);
                    } else {
                        setOpenSubsections(SUBSECTION_KEYS);
                        if (!openBlocks.includes("last-visit")) {
                            setOpenBlocks([...openBlocks, "last-visit"]);
                        }
                    }
                };

                const filteredIcons = isFirstVisit
                    ? (hasApptDetails ? [COLLAPSED_ICONS[0]] : [])
                    : COLLAPSED_ICONS;

                if (isFirstVisit && !hasApptDetails) {
                    return <EmptyVisitPlaceholder />;
                }

                return (
                    <VISSidebar
                        isCollapsed={isCollapsed}
                        onToggle={setIsCollapsed}
                        collapsedContent={<VISCollapsedIcons icons={filteredIcons} />}
                    >
                        <VISBlockAccordion value={openBlocks} onValueChange={setOpenBlocks}>
                            {hasApptDetails && (
                                <VISBlock value="appt-details" title="Appointment Details">
                                    <div className="px-4 py-3">
                                        <ApptVisitInfoView appt={activeMeetingStore.optApptDetails!} />
                                    </div>
                                </VISBlock>
                            )}

                            {!isFirstVisit && (
                                <VISBlock
                                    value="last-visit"
                                    title="Last Visit Summary"
                                    headerAction={<VISExpandAllButton onClick={toggleAll} isExpanded={isAllExpanded} />}
                                >
                                    <VISAccordion value={openSubsections} onValueChange={setOpenSubsections}>
                                        <VisitDetailsSubsection store={store} />
                                        <ComplaintSubsection store={store} />
                                        <CervicalScreeningSubsection store={store} />
                                        <MenstrualPatternSubsection store={store} />
                                        <OtherDetailsSubsection store={store} />
                                    </VISAccordion>
                                </VISBlock>
                            )}
                        </VISBlockAccordion>
                    </VISSidebar>
                );
            }}
        </Observer>
    );
}

function VisitDetailsSubsection({ store }: { store: GynacAddStore }) {
    const visitHeader = store.previousVisitData?.visitHeaderEntity;

    return (
        <VISSubsection
            value="visit-info"
            title="Visit Details"
            icon={<Calendar className="h-4 w-4" />}
            headerFg="text-blue-600"
            headerBg="bg-blue-50/50"
        >
            <VISSectionContent>
                <div className="grid grid-cols-2 gap-3">
                    <VISDataItem label="Visit No" value={visitHeader?.visitId?.toString() || "-"} />
                    <VISDataItem label="Mode" value={visitHeader?.consultationMode} />
                    <VISDataItem
                        label="Date"
                        value={visitHeader?.visitDate ? formatDate(new Date(visitHeader.visitDate)) : "-"}
                    />
                    <VISDataItem
                        label="Time"
                        value={visitHeader?.visitTime
                            ? formatTime(dayjs(`2000-01-01T${visitHeader.visitTime}`).toDate())
                            : "-"}
                    />
                </div>
                <VISDataItem
                    label="Seen By"
                    value={visitHeader?.doctorName || visitHeader?.seenBy?.toString() || store.sessionStore.currentUser?.fullName}
                />
            </VISSectionContent>
        </VISSubsection>
    );
}

function ComplaintSubsection({ store }: { store: GynacAddStore }) {
    const gynaecology = store.previousVisitData?.gynaecologyEntity;

    return (
        <VISSubsection
            value="complaint"
            title="Complaint"
            icon={<FileText className="h-4 w-4" />}
            headerFg="text-orange-600"
            headerBg="bg-orange-50/50"
        >
            <VISComment
                text={gynaecology?.presentComplaints || ""}
                className="bg-orange-50/30 border-orange-100/50 text-gray-700"
            />
        </VISSubsection>
    );
}

function CervicalScreeningSubsection({ store }: { store: GynacAddStore }) {
    const gynaecology = store.previousVisitData?.gynaecologyEntity;
    const isScreeningDone = gynaecology?.cervicalScreeningDone === "yes";

    return (
        <VISSubsection
            value="screening"
            title="Cervical Screening"
            icon={<ShieldCheck className="h-4 w-4" />}
            headerFg="text-purple-600"
            headerBg="bg-purple-50/50"
        >
            <VISSectionContent>
                <VISDataItem label="Screening Done" value={gynaecology?.cervicalScreeningDone} />
                {isScreeningDone && (
                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-purple-100/30">
                        <VISDataItem label="Type" value={gynaecology?.cervicalScreeningType} />
                        <VISDataItem label="Result" value={gynaecology?.cervicalScreeningResult} />
                        <VISDataItem
                            label="Last Test"
                            value={gynaecology?.cervicalScreeningDate
                                ? formatDate(new Date(gynaecology.cervicalScreeningDate))
                                : "-"}
                        />
                    </div>
                )}
            </VISSectionContent>
        </VISSubsection>
    );
}

function MenstrualPatternSubsection({ store }: { store: GynacAddStore }) {
    const gynaecology = store.previousVisitData?.gynaecologyEntity;
    const isReproductive = gynaecology?.menstrualStatus === "Reproductive";
    const isPostMenarche = gynaecology?.menstrualStatus === "post Menarche";
    const hasPain = gynaecology?.painWithPeriods === "yes";

    return (
        <VISSubsection
            value="menstrual"
            title="Menstrual Pattern"
            icon={<Activity className="h-4 w-4" />}
            headerFg="text-pink-600"
            headerBg="bg-pink-50/50"
        >
            <VISSectionContent>
                <div className="grid grid-cols-2 gap-3">
                    <VISDataItem label="Status" value={gynaecology?.menstrualStatus} />
                    {isReproductive && <VISDataItem label="LMP" value={gynaecology?.lmp} />}
                    {isPostMenarche && <VISDataItem label="Menopause Year" value={gynaecology?.menarche?.toString()} />}
                    <VISDataItem label="Para" value={gynaecology?.para?.toString()} />
                    <VISDataItem label="Contraception" value={gynaecology?.contraception} />
                    <VISDataItem label="Pattern" value={gynaecology?.menstrualPattern} />
                    <VISDataItem label="Menarche Age" value={gynaecology?.menarche?.toString()} />
                    <VISDataItem label="Flow" value={gynaecology?.flow} />
                    <VISDataItem
                        label="Cycle Length"
                        value={gynaecology?.cycleLength ? `${gynaecology.cycleLength} Days` : "-"}
                    />
                    <VISDataItem
                        label="Bleeding Duration"
                        value={gynaecology?.bleedingDuration ? `${gynaecology.bleedingDuration} Days` : "-"}
                    />
                    <VISDataItem label="Pain" value={gynaecology?.painWithPeriods} />
                    {hasPain && <VISDataItem label="Pain Duration" value={gynaecology?.painDuration?.toString()} />}
                </div>
                <VISDataItem
                    label="Inter-menstrual Spotting"
                    value={gynaecology?.interMenstrualSpotting ? "Yes" : "No"}
                />
            </VISSectionContent>
        </VISSubsection>
    );
}

function OtherDetailsSubsection({ store }: { store: GynacAddStore }) {
    const gynaecology = store.previousVisitData?.gynaecologyEntity;

    return (
        <VISSubsection
            value="other"
            title="Other Details"
            icon={<ClipboardList className="h-4 w-4" />}
            headerFg="text-green-700"
            headerBg="bg-green-50/50"
        >
            <VISSectionContent>
                <div className="space-y-4">
                    <OtherDetailItem
                        label="Micturition"
                        value={gynaecology?.micturition}
                        comment={gynaecology?.micturitionComments}
                    />
                    <OtherDetailItem
                        label="Bowels"
                        value={gynaecology?.bowels}
                        comment={gynaecology?.bowelsComments}
                        showBorder
                    />
                    <OtherDetailItem
                        label="Weight Change"
                        value={gynaecology?.weightChanges}
                        comment={gynaecology?.weightChangeComments}
                        showBorder
                    />
                </div>
            </VISSectionContent>
        </VISSubsection>
    );
}

interface OtherDetailItemProps {
    label: string;
    value?: string | null;
    comment?: string | null;
    showBorder?: boolean;
}

function OtherDetailItem({ label, value, comment, showBorder }: OtherDetailItemProps) {
    return (
        <div className={cn("space-y-1.5", showBorder && "pt-3 border-t border-gray-100")}>
            <VISDataItem label={label} value={value} />
            <VISComment text={comment || ""} className="bg-green-50/40 border-green-200 text-gray-600" />
        </div>
    );
}

function EmptyVisitPlaceholder() {
    return (
        <div className="bg-gray-50/50 border border-dashed border-gray-200 rounded-lg flex flex-col items-center justify-center text-center p-6 h-full" />
    );
}

export { GynacVisitInfoSidebar as VisitInfoSidebar };

