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
import type { GynacAddStore } from "./store";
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
} from "./visit-info-sidebar-components";
import { AppointmentDetailsView } from "../apptdetails/page";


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
    const [apptOpenItems, setApptOpenItems] = useState<string[]>(["appt-status"]);
    const [summaryOpenItems, setSummaryOpenItems] = useState<string[]>(SECTION_KEYS.slice(1));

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
                                        <AppointmentDetailsView store={store.appointmentDetailsStore} />
                                    </div>
                                </SidebarSection>
                            </Accordion>
                        </CustomSidebar>

                        {/* Block 2: Last Visit Summary (Only if NOT first visit) */}
                        {isFirstVisit ? (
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
                                            <InfoRow label="Visit No" value={store.visitNumber.value} />
                                            <InfoRow label="Date" value={store.visitDate.value} />
                                            <InfoRow label="Time" value={store.visitTime.value} />
                                            <InfoRow label="Mode" value={store.consultationMode.value} />
                                            <InfoRow label="Seen By" value={store.seenBy.value} />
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
                                            text={store.complaints.value}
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
                                            <InfoRow label="Screening Done" value={store.cervicalScreeningDone.value} />
                                            {store.cervicalScreeningDone.value === "yes" && (
                                                <NestedFieldGroup>
                                                    <InfoRow label="Type" value={store.cervicalScreeningType.value} />
                                                    <InfoRow label="Last Test" value={store.cervicalScreeningLastDate.value} />
                                                    <InfoRow label="Result" value={store.cervicalScreeningResult.value} />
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
                                            <InfoRow label="Status" value={store.menstrualStatus.value} variant="subtle" />

                                            {store.menstrualStatus.value === "Reproductive" && (
                                                <InfoRow label="LMP" value={store.lmp.value} variant="pink" />
                                            )}
                                            {store.menstrualStatus.value === "post Menarche" && (
                                                <InfoRow label="Menopause Year" value={store.menopauseAttainedYear.value} />
                                            )}

                                            <InfoRow label="Para" value={store.para.value} />
                                            <InfoRow label="Contraception" value={store.contraception.value} />
                                            <InfoRow label="Pattern" value={store.menstrualPattern.value} />
                                            <InfoRow label="Menarche Age" value={store.menarcheAge.value} />
                                            <InfoRow label="Flow" value={store.flow.value} />

                                            <InfoRow label="Cycle Length" value={store.cycleLength.value ? `${store.cycleLength.value} Days` : "-"} />
                                            <InfoRow label="Bleeding Duration" value={store.bleedingDuration.value ? `${store.bleedingDuration.value} Days` : "-"} />

                                            <InfoRow label="Pain" value={store.painWithPeriods.value} />
                                            {store.painWithPeriods.value === "yes" && (
                                                <PainDurationBadge value={store.durationOfPain.value} />
                                            )}

                                            <InfoRow
                                                label="Inter-menstrual Spotting"
                                                value={store.interMenstrualBleeding.value}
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
                                                { label: "Micturition", value: store.micturition.value, comments: store.micturitionComments.value },
                                                { label: "Bowels", value: store.bowels.value, comments: store.bowelsComments.value },
                                                { label: "Weight Change", value: store.recentWeightChange.value, comments: store.recentWeightChangeComments.value }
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
                                <Activity className={cn("text-gray-300 transition-all", isSidebarsCollapsed ? "h-4 w-4" : "h-8 w-8 mb-2")} />
                                {!isSidebarsCollapsed && (
                                    <>
                                        <p className="text-sm font-medium text-gray-400">First Visit</p>
                                        <p className="text-[11px] text-gray-400 mt-1 uppercase tracking-wider">No history available</p>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}
