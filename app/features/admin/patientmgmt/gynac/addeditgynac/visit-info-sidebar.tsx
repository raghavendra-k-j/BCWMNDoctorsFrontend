import { Observer } from "mobx-react-lite";
import { useState } from "react";
import {
    Calendar,
    FileText,
    Activity,
    ShieldCheck,
    ClipboardList,
    Clock,
    User,
    AlertCircle
} from "lucide-react";
import { Accordion } from "@/ui/components/accordion/accordion";
import { LongText } from "@/ui/components/long-text/long-text";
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
    const [openItems, setOpenItems] = useState<string[]>(SECTION_KEYS);

    const isAllExpanded = openItems.length > 0;

    const toggleAll = () => {
        setOpenItems(isAllExpanded ? [] : SECTION_KEYS);
    };

    return (
        <CustomSidebar
            title="Last Visit Summary"
            collapsedContent={<CustomSidebarCollapsedIcons icons={COLLAPSED_ICONS} />}
            action={<ExpandAllButton onClick={toggleAll} isExpanded={isAllExpanded} />}
            height="h-full"
        >
            <Accordion
                type="multiple"
                value={openItems}
                onValueChange={setOpenItems}
                className="w-full"
            >
                {/* Appointment Status */}
                <SidebarSection
                    value="appt-status"
                    title="Appointment Status"
                    icon={<Clock className="h-4 w-4" />}
                    colorClass="text-indigo-500"
                    bgClass="bg-indigo-100/50"
                >
                    <AppointmentDetailsView store={store.appointmentDetailsStore} />
                </SidebarSection>
                {/* Visit Details */}
                <SidebarSection
                    value="visit-info"
                    title="Visit Details"
                    icon={<Calendar className="h-4 w-4" />}
                    colorClass="text-blue-500"
                    bgClass="bg-blue-100/50"
                >
                    <Observer>
                        {() => (
                            <SectionWrapper>
                                <InfoRow label="Visit No" value={store.visitNumber.value} />
                                <InfoRow label="Date" value={store.visitDate.value} />
                                <InfoRow label="Time" value={store.visitTime.value} />
                                <InfoRow label="Mode" value={store.consultationMode.value} />
                                <InfoRow label="Seen By" value={store.seenBy.value} />
                            </SectionWrapper>
                        )}
                    </Observer>
                </SidebarSection>

                {/* Present Complaint */}
                <SidebarSection
                    value="complaint"
                    title="Present Complaint"
                    icon={<FileText className="h-4 w-4" />}
                    colorClass="text-orange-500"
                    bgClass="bg-orange-100/50"
                >
                    <Observer>
                        {() => (
                            <DetailsComment
                                text={store.complaints.value}
                                variant="orange"
                                maxChars={120}
                            />
                        )}
                    </Observer>
                </SidebarSection>

                {/* Cervical Cancer Screening */}
                <SidebarSection
                    value="screening"
                    title="Cervical Screening"
                    icon={<ShieldCheck className="h-4 w-4" />}
                    colorClass="text-purple-500"
                    bgClass="bg-purple-100/50"
                >
                    <Observer>
                        {() => (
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
                        )}
                    </Observer>
                </SidebarSection>

                {/* Menstrual Pattern */}
                <SidebarSection
                    value="menstrual"
                    title="Menstrual Pattern"
                    icon={<Activity className="h-4 w-4" />}
                    colorClass="text-pink-500"
                    bgClass="bg-pink-100/50"
                >
                    <Observer>
                        {() => (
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
                        )}
                    </Observer>
                </SidebarSection>

                {/* Other Details */}
                <SidebarSection
                    value="other"
                    title="Other Details"
                    icon={<ClipboardList className="h-4 w-4" />}
                    colorClass="text-green-600"
                    bgClass="bg-green-100/50"
                >
                    <Observer>
                        {() => (
                            <SectionList
                                items={[
                                    { label: "Micturition", value: store.micturition.value, comments: store.micturitionComments.value },
                                    { label: "Bowels", value: store.bowels.value, comments: store.bowelsComments.value },
                                    { label: "Weight Change", value: store.recentWeightChange.value, comments: store.recentWeightChangeComments.value }
                                ]}
                            />
                        )}
                    </Observer>
                </SidebarSection>
            </Accordion>
        </CustomSidebar>
    );
}
