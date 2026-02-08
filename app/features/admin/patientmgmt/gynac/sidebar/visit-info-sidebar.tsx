import { Observer } from "mobx-react-lite";
import { useState, useMemo } from "react";
import {
    Calendar,
    FileText,
    Activity,
    ShieldCheck,
    ClipboardList,
    Clock,
} from "lucide-react";
import { Accordion } from "@/ui/components/accordion/accordion";
import { cn } from "@/ui/utils/cn";
import type { GynacAddStore } from "../gynaecological-visit-form/stores/gynac-add-store";
import { CustomSidebar, CustomSidebarCollapsedIcons } from "@/features/shared/components/admin-containers/custom-sidebar";
import {
    InfoRow,
    SidebarSection,
    DetailsComment,
    SectionWrapper,
    NestedFieldGroup,
    PainDurationBadge,
    SectionList,
    ExpandAllButton
} from "@/features/shared/components/admin-containers/visit-info-sidebar-components";
import { ApptVisitInfoView } from "../../components/appt-visit-info";
import { useActiveMeetingStore } from "../../components/active-meeting/store";
import { formatTime } from "@/core/utils/date-fmt";
import dayjs from "dayjs";



// --- Configuration ---

const SECTION_KEYS = ["appt-status", "visit-info", "complaint", "screening", "menstrual", "other"];

const COLLAPSED_ICONS = [
    { icon: <Clock className="h-5 w-5 text-indigo-500" />, title: "Appointment Status" },
    { icon: <Calendar className="h-5 w-5 text-blue-500" />, title: "Visit Details" },
    { icon: <FileText className="h-5 w-5 text-orange-500" />, title: "Present Complaint" },
    { icon: <ShieldCheck className="h-5 w-5 text-purple-500" />, title: "Cervical Cancer Screening" },
    { icon: <Activity className="h-5 w-5 text-pink-500" />, title: "Menstrual Pattern" },
    { icon: <ClipboardList className="h-5 w-5 text-green-500" />, title: "Other Details" },
];

interface VisitInfoSidebarProps {
    store: GynacAddStore;
}

// --- Main Component ---

export function VisitInfoSidebar({ store }: VisitInfoSidebarProps) {
    // Master state for the entire sidebar's width
    const [isSidebarsCollapsed, setIsSidebarsCollapsed] = useState(false);

    // Independent states for each block's accordion items (internal expansion)
    const [apptOpenItems, setApptOpenItems] = useState<string[]>([]);
    const [summaryOpenItems, setSummaryOpenItems] = useState<string[]>([]);
    const activeMeetingStore = useActiveMeetingStore();

    return (
        <Observer>
            {() => {
                const isFirstVisit = store.visitNumber.value === "1";

                // Logic for Appointment Status block expansion
                const isApptAllExpanded = apptOpenItems.length > 0;
                const toggleAppt = () => setApptOpenItems(isApptAllExpanded ? [] : ["appt-status"]);

                // Logic for Last Visit Summary block expansion
                const summarySections = SECTION_KEYS.slice(1);
                const isSummaryAllExpanded = summaryOpenItems.length > 0;
                const toggleSummary = () => setSummaryOpenItems(isSummaryAllExpanded ? [] : summarySections);

                const filteredIcons = isFirstVisit ? [COLLAPSED_ICONS[0]] : COLLAPSED_ICONS;

                return (
                    <div className="flex flex-col gap-3 h-full">
                        {/* Block 1: Appointment Status */}
                        {activeMeetingStore.optApptDetails && (
                            <CustomSidebar
                                title="Appointment Status"
                                height="h-auto"
                                isCollapsed={isSidebarsCollapsed}
                                onToggle={setIsSidebarsCollapsed}
                                action={!isSidebarsCollapsed && <ExpandAllButton onClick={toggleAppt} isExpanded={isApptAllExpanded} />}
                                collapsedContent={<CustomSidebarCollapsedIcons icons={[filteredIcons[0]]} />}
                                className="flex-shrink-0"
                            >
                                <Accordion
                                    type="multiple"
                                    value={apptOpenItems}
                                    onValueChange={setApptOpenItems}
                                    className="w-full"
                                >
                                    <SidebarSection
                                        value="appt-status"
                                        title="Appointment Status"
                                        icon={<Clock className="h-4 w-4" />}
                                        colorClass="text-indigo-500"
                                        bgClass="bg-indigo-100/50"
                                    >
                                        <div className="px-1 py-1">
                                            <ApptVisitInfoView appt={activeMeetingStore.optApptDetails} />
                                        </div>
                                    </SidebarSection>
                                </Accordion>
                            </CustomSidebar>
                        )}

                        {/* Block 2: Last Visit Summary (Only if NOT first visit) */}
                        {!isFirstVisit ? (
                            <CustomSidebar
                                title="Last Visit Summary"
                                height="flex-1"
                                showToggle={false} // Removed collapse icon from this section as requested
                                isCollapsed={isSidebarsCollapsed}
                                onToggle={setIsSidebarsCollapsed}
                                action={!isSidebarsCollapsed && <ExpandAllButton onClick={toggleSummary} isExpanded={isSummaryAllExpanded} />}
                                collapsedContent={<CustomSidebarCollapsedIcons icons={filteredIcons.slice(1)} />}
                                className="min-h-0"
                            >
                                <Accordion
                                    type="multiple"
                                    value={summaryOpenItems}
                                    onValueChange={setSummaryOpenItems}
                                    className="w-full"
                                >
                                    {/* Visit Details */}
                                    <SidebarSection
                                        value="visit-info"
                                        title="Visit Details"
                                        icon={<Calendar className="h-4 w-4" />}
                                        colorClass="text-blue-500"
                                        bgClass="bg-blue-100/50"
                                    >
                                        <SectionWrapper>
                                            <InfoRow label="Visit No" value={store.previousVisitData?.visitHeaderEntity?.visitId?.toString() || "-"} />
                                            <InfoRow label="Date" value={store.previousVisitData?.visitHeaderEntity?.visitDate ? new Date(store.previousVisitData.visitHeaderEntity.visitDate) : null} />
                                            <InfoRow label="Time" value={store.previousVisitData?.visitHeaderEntity?.visitTime ? formatTime(dayjs(`2000-01-01T${store.previousVisitData.visitHeaderEntity.visitTime}`).toDate()) : "-"} />
                                            <InfoRow label="Mode" value={store.previousVisitData?.visitHeaderEntity?.consultationMode} />
                                            <InfoRow label="Seen By" value={store.previousVisitData?.visitHeaderEntity?.doctorName || store.previousVisitData?.visitHeaderEntity?.seenBy?.toString() || store.sessionStore.currentUser?.fullName} />
                                        </SectionWrapper>
                                    </SidebarSection>

                                    {/* Present Complaint */}
                                    <SidebarSection
                                        value="complaint"
                                        title=" Complaint"
                                        icon={<FileText className="h-4 w-4" />}
                                        colorClass="text-orange-500"
                                        bgClass="bg-orange-100/50"
                                    >
                                        <DetailsComment
                                            text={store.previousVisitData?.gynaecologyEntity?.presentComplaints || ""}
                                            variant="orange"
                                            maxChars={120}
                                        />
                                    </SidebarSection>

                                    {/* Cervical Cancer Screening */}
                                    <SidebarSection
                                        value="screening"
                                        title="Cervical Screening"
                                        icon={<ShieldCheck className="h-4 w-4" />}
                                        colorClass="text-purple-500"
                                        bgClass="bg-purple-100/50"
                                    >
                                        <SectionWrapper>
                                            <InfoRow label="Screening Done" value={store.previousVisitData?.gynaecologyEntity?.cervicalScreeningDone} />
                                            {store.previousVisitData?.gynaecologyEntity?.cervicalScreeningDone === "yes" && (
                                                <NestedFieldGroup>
                                                    <InfoRow label="Type" value={store.previousVisitData?.gynaecologyEntity?.cervicalScreeningType} />
                                                    <InfoRow label="Last Test" value={store.previousVisitData?.gynaecologyEntity?.cervicalScreeningDate ? new Date(store.previousVisitData.gynaecologyEntity.cervicalScreeningDate) : null} />
                                                    <InfoRow label="Result" value={store.previousVisitData?.gynaecologyEntity?.cervicalScreeningResult} />
                                                </NestedFieldGroup>
                                            )}
                                        </SectionWrapper>
                                    </SidebarSection>

                                    {/* Menstrual Pattern */}
                                    <SidebarSection
                                        value="menstrual"
                                        title="Menstrual Pattern"
                                        icon={<Activity className="h-4 w-4" />}
                                        colorClass="text-pink-500"
                                        bgClass="bg-pink-100/50"
                                    >
                                        <SectionWrapper>
                                            <InfoRow label="Status" value={store.previousVisitData?.gynaecologyEntity?.menstrualStatus} variant="subtle" />

                                            {store.previousVisitData?.gynaecologyEntity?.menstrualStatus === "Reproductive" && (
                                                <InfoRow label="LMP" value={store.previousVisitData?.gynaecologyEntity?.lmp} variant="pink" />
                                            )}
                                            {store.previousVisitData?.gynaecologyEntity?.menstrualStatus === "post Menarche" && (
                                                <InfoRow label="Menopause Year" value={store.previousVisitData?.gynaecologyEntity?.menarche?.toString()} />
                                            )}

                                            <InfoRow label="Para" value={store.previousVisitData?.gynaecologyEntity?.para?.toString()} />
                                            <InfoRow label="Contraception" value={store.previousVisitData?.gynaecologyEntity?.contraception} />
                                            <InfoRow label="Pattern" value={store.previousVisitData?.gynaecologyEntity?.menstrualPattern} />
                                            <InfoRow label="Menarche Age" value={store.previousVisitData?.gynaecologyEntity?.menarche?.toString()} />
                                            <InfoRow label="Flow" value={store.previousVisitData?.gynaecologyEntity?.flow} />

                                            <InfoRow label="Cycle Length" value={store.previousVisitData?.gynaecologyEntity?.cycleLength ? `${store.previousVisitData.gynaecologyEntity.cycleLength} Days` : "-"} />
                                            <InfoRow label="Bleeding Duration" value={store.previousVisitData?.gynaecologyEntity?.bleedingDuration ? `${store.previousVisitData.gynaecologyEntity.bleedingDuration} Days` : "-"} />

                                            <InfoRow label="Pain" value={store.previousVisitData?.gynaecologyEntity?.painWithPeriods} />
                                            {store.previousVisitData?.gynaecologyEntity?.painWithPeriods === "yes" && (
                                                <PainDurationBadge value={store.previousVisitData?.gynaecologyEntity?.painDuration ? [store.previousVisitData.gynaecologyEntity.painDuration.toString()] : []} />
                                            )}

                                            <InfoRow
                                                label="Inter-menstrual Spotting"
                                                value={store.previousVisitData?.gynaecologyEntity?.interMenstrualSpotting ? "yes" : "no"}
                                                variant="subtle"
                                            />
                                        </SectionWrapper>
                                    </SidebarSection>

                                    {/* Other Details */}
                                    <SidebarSection
                                        value="other"
                                        title="Other Details"
                                        icon={<ClipboardList className="h-4 w-4" />}
                                        colorClass="text-green-600"
                                        bgClass="bg-green-100/50"
                                    >
                                        <SectionList
                                            items={[
                                                { label: "Micturition", value: store.previousVisitData?.gynaecologyEntity?.micturition, comments: store.previousVisitData?.gynaecologyEntity?.micturitionComments },
                                                { label: "Bowels", value: store.previousVisitData?.gynaecologyEntity?.bowels, comments: store.previousVisitData?.gynaecologyEntity?.bowelsComments },
                                                { label: "Weight Change", value: store.previousVisitData?.gynaecologyEntity?.weightChanges, comments: store.previousVisitData?.gynaecologyEntity?.weightChangeComments }
                                            ]}
                                        />
                                    </SidebarSection>
                                </Accordion>
                            </CustomSidebar>
                        ) : (
                            <div className={cn(
                                "bg-gray-50/50 border border-dashed border-gray-200 rounded-lg flex flex-col items-center justify-center text-center transition-all duration-300",
                                isSidebarsCollapsed ? "p-2 h-12" : "p-6 flex-1"
                            )}>
                                {/* <span className="text-gray-400 text-sm">No previous visit data available</span> */}
                            </div>
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}
