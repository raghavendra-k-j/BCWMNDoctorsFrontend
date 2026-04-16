import React, { useState } from "react";
import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { formatPhone } from "@/core/utils/phone-fmt";
import { calculateAgeWithMonths } from "@/domain/common/utils/calender-util";
import { usePatientDetailsStore } from "../../common/profile-view/context";
import { serverFileUrl } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar/avatar";
import { Button } from "@/ui/components/button/button";
import { ActiveStatusBadge } from "@/features/shared/components/badges/active-status-badge";
import {
    User, MapPin, Users, AlertCircle,
} from "lucide-react";
import { cn } from "@/ui/utils/cn";

/* ─── Types ───────────────────────────────────────────────────────── */

type TabId = "personal" | "address" | "husband" | "emergency";

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: "personal",  label: "Personal Details",   icon: <User className="size-3.5" /> },
    { id: "address",   label: "Address Details",    icon: <MapPin className="size-3.5" /> },
    { id: "husband",   label: "Husband / Partner",  icon: <Users className="size-3.5" /> },
    { id: "emergency", label: "Emergency Contact",  icon: <AlertCircle className="size-3.5" /> },
];

/* ─── Main component ──────────────────────────────────────────────── */

export function PatientPortalProfileReadView() {
    const store = usePatientDetailsStore();
    const pd = store.patientDetails;
    const [activeTab, setActiveTab] = useState<TabId>("personal");

    const bloodGroupLabel = pd.bloodGroup
        ? `${pd.bloodGroup.label}${pd.bloodRhFactor?.label ?? ""}`
        : null;
    const regDateLabel = pd.regDate ? formatDate(new Date(pd.regDate)) : null;
    const fullName     = `${pd.salutation ? pd.salutation + ". " : ""}${pd.name}`;
    const regTime      = pd.regTime
        ? (() => { const [h, m] = pd.regTime.split(":").map(Number); return formatTime(new Date(1970, 0, 1, h, m)); })()
        : null;

    return (
        <div className="flex-1 min-h-0 overflow-y-auto w-full">
            <div className="p-3 lg:p-4 max-w-6xl mx-auto space-y-2.5 lg:space-y-3">

                {/* ── Top bar ──────────────────────────────────────── */}
                {store.canEdit && (
                    <div className="flex justify-end">
                        <Button
                            variant="default"
                            size="sm"
                            className="h-7 text-xs px-3"
                            onClick={() => store.enterEditMode()}
                        >
                            Edit Profile
                        </Button>
                    </div>
                )}

                {/* ── Profile header card ───────────────────────────── */}
                <div className="bg-surface rounded-xl border border-default shadow-sm p-3 lg:p-3.5">
                    <div className="flex flex-row gap-3 items-center">
                        <Avatar
                            id={pd.patientId}
                            name={pd.name}
                            imageUrl={pd.profilePictureUrl ? serverFileUrl(pd.profilePictureUrl) : null}
                            className="size-12 lg:size-14 rounded-lg shrink-0"
                            textSizeClass="text-xl"
                        />
                        <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                                <span className="text-sm lg:text-[15px] font-semibold text-strong leading-snug">
                                    {fullName}
                                </span>
                                <ActiveStatusBadge isActive={pd.isActive} />
                            </div>
                            <div className="flex flex-wrap gap-x-3 gap-y-0.5">
                                {pd.patientId    && <MetaChip label="ID"       value={pd.patientId} />}
                                {pd.dob          && <MetaChip label="DOB"      value={formatDate(pd.dob)} />}
                                {pd.dob          && <MetaChip label="Age"      value={(() => { const { years, months } = calculateAgeWithMonths(pd.dob!); const parts = []; if (years > 0) parts.push(`${years} yr${years !== 1 ? 's' : ''}`); if (months > 0) parts.push(`${months} mo`); return parts.length ? parts.join(' ') : '< 1 mo'; })()} />}
                                {bloodGroupLabel  && <MetaChip label="BG"      value={bloodGroupLabel} />}
                                {pd.hospitalNo   && <MetaChip label="Hosp. No" value={pd.hospitalNo} />}
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Tabbed content card ──────────────────────────── */}
                <div className="bg-surface rounded-xl border border-default shadow-sm overflow-hidden">

                    {/* Mobile: scrollable tab bar */}
                    <div className="lg:hidden flex overflow-x-auto no-scrollbar border-b border-default">
                        {TABS.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={cn(
                                    "flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 transition-colors shrink-0",
                                    activeTab === tab.id
                                        ? "border-primary text-primary bg-primary/5"
                                        : "border-transparent text-secondary hover:text-default"
                                )}
                            >
                                {tab.icon}
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Desktop: tab bar */}
                    <div className="hidden lg:flex border-b border-default bg-primary-50/20">
                        {TABS.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={cn(
                                    "flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 transition-colors",
                                    activeTab === tab.id
                                        ? "border-primary text-primary bg-primary/5"
                                        : "border-transparent text-secondary hover:text-default hover:bg-background"
                                )}
                            >
                                {tab.icon}
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Content */}
                    <div className="p-3 lg:p-4">
                        {activeTab === "personal"  && <PersonalTab regTime={regTime} regDateLabel={regDateLabel} />}
                        {activeTab === "address"   && <AddressTab />}
                        {activeTab === "husband"   && <HusbandTab />}
                        {activeTab === "emergency" && <EmergencyTab />}
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ─── MetaChip ────────────────────────────────────────────────────── */

function MetaChip({ label, value }: { label: string; value: string }) {
    return (
        <span className="text-[11px] text-secondary">
            {label}:{" "}
            <span className="text-default font-medium">{value}</span>
        </span>
    );
}

/* ─── Field ───────────────────────────────────────────────────────── */

function Field({ label, value, className }: {
    label: string; value: string | null | undefined; className?: string;
}) {
    return (
        <div className={cn("flex flex-col gap-0.5", className)}>
            <span className="text-[10px] lg:text-xs font-medium text-secondary uppercase tracking-wide leading-none">
                {label}
            </span>
            <span className={cn(
                "text-xs lg:text-sm leading-snug break-words",
                value ? "text-default font-medium" : "text-secondary italic"
            )}>
                {value || "Not provided"}
            </span>
        </div>
    );
}

/* ─── InfoGrid ────────────────────────────────────────────────────── */

function InfoGrid({ children, cols = "2-3" }: {
    children: React.ReactNode; cols?: "2-3" | "2-4";
}) {
    return (
        <div className={cn(
            "grid gap-x-5 gap-y-3",
            cols === "2-4" ? "grid-cols-2 lg:grid-cols-4" : "grid-cols-2 lg:grid-cols-3"
        )}>
            {children}
        </div>
    );
}

/* ─── SectionBlock — titled group inside a tab ───────────────────── */

function SectionBlock({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="space-y-2.5">
            <div className="flex items-center gap-2">
                <span className="text-[10px] lg:text-xs font-semibold text-primary-700 uppercase tracking-wider whitespace-nowrap">
                    {title}
                </span>
                <div className="flex-1 h-px bg-primary-50/60 border-t border-default" />
            </div>
            {children}
        </div>
    );
}

/* ─── Tab content ─────────────────────────────────────────────────── */

function PersonalTab({ regTime, regDateLabel }: { regTime: string | null; regDateLabel: string | null }) {
    const { patientDetails: pd } = usePatientDetailsStore();
    return (
        <div className="space-y-4">
            <SectionBlock title="Contact Details">
                <InfoGrid cols="2-4">
                    <Field label="Phone"      value={pd.phone && formatPhone(pd.phone)} />
                    <Field label="WhatsApp"   value={pd.whatsappNo && formatPhone(pd.whatsappNo)} />
                    <Field label="Alt. Phone" value={pd.phoneSecondary && formatPhone(pd.phoneSecondary)} />
                    <Field label="Email"      value={pd.email} />
                </InfoGrid>
            </SectionBlock>

            <SectionBlock title="Personal Details">
                <InfoGrid cols="2-4">
                    <Field label="Occupation"      value={pd.occupation} />
                    <Field label="Marital Status"  value={pd.maritalStatus} />
                </InfoGrid>
            </SectionBlock>

            <SectionBlock title="Registration Details">
                <InfoGrid cols="2-4">
                    <Field label="Date"       value={regDateLabel} />
                    <Field label="Time"       value={regTime} />
                    <Field label="Mode"       value={pd.regMode} />
                    <Field label="Created By" value={pd.accountCreatedBy} />
                </InfoGrid>
            </SectionBlock>

            {pd.basicComments && (
                <SectionBlock title="Comments">
                    <Field label="Comments" value={pd.basicComments} />
                </SectionBlock>
            )}
        </div>
    );
}

function AddressTab() {
    const { patientDetails: pd } = usePatientDetailsStore();
    return (
        <div className="space-y-4">
            <SectionBlock title="Address Details">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-5 gap-y-3">
                    <Field label="Address Line 1" value={pd.addressLine1} />
                    <Field label="Address Line 2" value={pd.addressLine2} />
                </div>
            </SectionBlock>
            <SectionBlock title="Location Details">
                <InfoGrid cols="2-4">
                    <Field label="City"     value={pd.city} />
                    <Field label="State"    value={pd.state} />
                    <Field label="Country"  value={pd.country} />
                    <Field label="PIN Code" value={pd.pincode} />
                </InfoGrid>
            </SectionBlock>
        </div>
    );
}

function HusbandTab() {
    const { patientDetails: pd } = usePatientDetailsStore();
    const bg = pd.husbandBloodGroup
        ? `${pd.husbandBloodGroup.label}${pd.husbandBloodRhFactor?.label ?? ""}`
        : null;
    return (
        <SectionBlock title="Partner Details">
            <InfoGrid>
                <Field label="Name"        value={pd.husbandName} />
                <Field label="Occupation"  value={pd.husbandOccupation} />
                <Field label="Blood Group" value={bg} />
            </InfoGrid>
        </SectionBlock>
    );
}

function EmergencyTab() {
    const { patientDetails: pd } = usePatientDetailsStore();
    return (
        <SectionBlock title="Emergency Contact Details">
            <InfoGrid>
                <Field label="Contact Name"  value={pd.emergencyContactName} />
                <Field label="Relationship"  value={pd.emergencyContactRelationship} />
                <Field label="Phone"         value={pd.emergencyContactPhone && formatPhone(pd.emergencyContactPhone)} />
            </InfoGrid>
        </SectionBlock>
    );
}
