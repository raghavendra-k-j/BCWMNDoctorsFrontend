import React, { useState } from "react";
import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { formatPhone } from "@/core/utils/phone-fmt";
import { calculateAge } from "@/domain/common/utils/calender-util";
import { usePatientDetailsStore } from "../../common/profile-view/context";
import { serverFileUrl } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar/avatar";
import { Button } from "@/ui/components/button/button";
import { ActiveStatusBadge } from "@/features/shared/components/badges/active-status-badge";
import {
    Droplets, Calendar, Building2, Hash, Phone, Mail,
    User, MapPin, Users, MessageSquare, AlertCircle, ChevronDown,
} from "lucide-react";
import { cn } from "@/ui/utils/cn";

/* ─── Types ───────────────────────────────────────────────────────── */

type TabId = "personal" | "address" | "husband" | "comments" | "emergency";

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
    { id: "personal",  label: "Personal Info",     icon: <User className="size-3.5" /> },
    { id: "address",   label: "Address Details",   icon: <MapPin className="size-3.5" /> },
    { id: "husband",   label: "Husband / Partner", icon: <Users className="size-3.5" /> },
    { id: "comments",  label: "Comments",          icon: <MessageSquare className="size-3.5" /> },
    { id: "emergency", label: "Emergency Contact", icon: <AlertCircle className="size-3.5" /> },
];

/* ─── Main component ──────────────────────────────────────────────── */

export function PatientPortalProfileReadView() {
    const store = usePatientDetailsStore();
    const pd = store.patientDetails;
    const [activeTab, setActiveTab] = useState<TabId>("personal");

    const bloodGroupLabel = pd.bloodGroup
        ? `${pd.bloodGroup.label}${pd.bloodRhFactor?.label ?? ""}`
        : null;
    const branchLabel  = (pd as any).branchName || (pd as any).branch || null;
    const regDateLabel = pd.regDate ? formatDate(new Date(pd.regDate)) : null;
    const fullName     = `${pd.salutation ? pd.salutation + ". " : ""}${pd.name}`;
    const regTime      = pd.regTime
        ? (() => { const [h, m] = pd.regTime.split(":").map(Number); return formatTime(new Date(1970, 0, 1, h, m)); })()
        : null;

    return (
        <div className="flex-1 min-h-0 overflow-y-auto w-full">
            <div className="p-3 lg:p-5 max-w-6xl mx-auto space-y-2.5 lg:space-y-3">

                {/* ── Top bar ──────────────────────────────────────── */}
                <div className="flex items-center justify-between">
                    <h2 className="text-xs font-semibold text-secondary uppercase tracking-widest">
                        My Profile
                    </h2>
                    {store.canEdit && (
                        <Button
                            variant="default"
                            size="sm"
                            className="h-7 text-xs px-3"
                            onClick={() => store.enterEditMode()}
                        >
                            Edit Profile
                        </Button>
                    )}
                </div>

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
                                {pd.dob          && <MetaChip label="Age"      value={`${calculateAge(pd.dob)} yrs`} />}
                                {bloodGroupLabel  && <MetaChip label="BG"      value={bloodGroupLabel} />}
                                {pd.hospitalNo   && <MetaChip label="Hosp. No" value={pd.hospitalNo} />}
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── Mobile-only: 3-col key cards ─────────────────── */}
                <div className="grid grid-cols-3 gap-2 lg:hidden">
                    <KeyCard icon={<Droplets className="size-3.5 text-red-500" />}     iconBg="bg-red-50"     label="Blood Group" value={bloodGroupLabel} />
                    <KeyCard icon={<Calendar className="size-3.5 text-primary" />}     iconBg="bg-primary/10" label="Reg. Date"   value={regDateLabel} />
                    <KeyCard icon={<Building2 className="size-3.5 text-emerald-600" />} iconBg="bg-emerald-50" label="Branch"     value={branchLabel} />
                </div>

                {/* ── Two-column layout (desktop only) ─────────────── */}
                <div className="lg:flex lg:gap-4 lg:items-start space-y-2.5 lg:space-y-0">

                    {/* LEFT: tabbed content ───────────────────────── */}
                    <div className="lg:flex-1 lg:min-w-0">
                        <div className="bg-surface rounded-xl border border-default shadow-sm overflow-hidden">

                            {/* Mobile: dropdown */}
                            <div className="lg:hidden border-b border-default px-3 py-2">
                                <div className="relative">
                                    <select
                                        value={activeTab}
                                        onChange={(e) => setActiveTab(e.target.value as TabId)}
                                        className="w-full appearance-none bg-background border border-default rounded-lg px-3 py-1.5 text-xs font-medium text-default pr-8 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                                    >
                                        {TABS.map((t) => (
                                            <option key={t.id} value={t.id}>{t.label}</option>
                                        ))}
                                    </select>
                                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 size-3.5 text-secondary pointer-events-none" />
                                </div>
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
                            <div className="p-3 lg:p-5">
                                {activeTab === "personal"  && <PersonalTab regTime={regTime} />}
                                {activeTab === "address"   && <AddressTab />}
                                {activeTab === "husband"   && <HusbandTab />}
                                {activeTab === "comments"  && <CommentsTab />}
                                {activeTab === "emergency" && <EmergencyTab />}
                            </div>
                        </div>
                    </div>

                    {/* RIGHT: sticky overview panel (desktop only) ─── */}
                    <aside className="hidden lg:block lg:w-64 xl:w-72 lg:shrink-0 lg:sticky lg:top-3">
                        <div className="bg-surface rounded-xl border border-default shadow-sm overflow-hidden">

                            {/* Panel header */}
                            <div className="flex items-center border-b border-default bg-primary-50/20 px-4 py-2">
                                <span className="text-base-p font-bold text-primary-700">
                                    Patient Overview
                                </span>
                            </div>

                            {/* Clinical info group */}
                            <div className="px-4 pt-3 pb-1">
                                <GroupLabel>Clinical</GroupLabel>
                            </div>
                            <div className="divide-y divide-default px-2">
                                <OverviewRow icon={<Droplets className="size-3.5 text-red-500" />}      iconBg="bg-red-50"      label="Blood Group"       value={bloodGroupLabel} />
                                <OverviewRow icon={<Calendar className="size-3.5 text-primary" />}      iconBg="bg-primary/10"  label="Registration Date" value={regDateLabel} />
                                <OverviewRow icon={<Building2 className="size-3.5 text-emerald-600" />} iconBg="bg-emerald-50"  label="Branch"            value={branchLabel} />
                                {pd.hospitalNo && (
                                    <OverviewRow icon={<Hash className="size-3.5 text-secondary" />}   iconBg="bg-background"  label="Hospital No."      value={pd.hospitalNo} />
                                )}
                            </div>

                            {/* Divider between groups */}
                            <div className="px-4 pt-3 pb-1 mt-1 border-t border-default">
                                <GroupLabel>Contact</GroupLabel>
                            </div>
                            <div className="divide-y divide-default px-2 pb-2">
                                <OverviewRow icon={<Phone className="size-3.5 text-secondary" />} iconBg="bg-background" label="Phone" value={pd.phone ? formatPhone(pd.phone) : null} />
                                {pd.email && (
                                    <OverviewRow icon={<Mail className="size-3.5 text-secondary" />} iconBg="bg-background" label="Email" value={pd.email} />
                                )}
                            </div>

                        </div>
                    </aside>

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

/* ─── KeyCard — mobile only ───────────────────────────────────────── */

function KeyCard({ icon, iconBg, label, value }: {
    icon: React.ReactNode; iconBg: string; label: string; value: string | null | undefined;
}) {
    return (
        <div className="bg-surface rounded-lg border border-default shadow-sm p-2 flex items-center gap-2">
            <div className={cn("rounded-md p-1.5 shrink-0", iconBg)}>{icon}</div>
            <div className="min-w-0">
                <p className="text-[9px] text-secondary font-medium uppercase tracking-wide leading-none mb-0.5">{label}</p>
                <p className="text-[11px] font-semibold text-default leading-snug truncate">{value || "—"}</p>
            </div>
        </div>
    );
}

/* ─── OverviewRow — right sidebar rows ───────────────────────────── */

function OverviewRow({ icon, iconBg, label, value }: {
    icon: React.ReactNode; iconBg: string; label: string; value: string | null | undefined;
}) {
    return (
        <div className="flex items-center gap-2.5 py-2 px-2">
            <div className={cn("rounded-md p-1 shrink-0", iconBg)}>{icon}</div>
            <div className="min-w-0 flex-1">
                <p className="text-[10px] text-secondary font-medium leading-none mb-0.5 uppercase tracking-wide">{label}</p>
                <p className={cn(
                    "text-xs leading-snug truncate",
                    value ? "text-default font-semibold" : "text-secondary italic"
                )}>
                    {value || "Not provided"}
                </p>
            </div>
        </div>
    );
}

/* ─── GroupLabel — sidebar group title ───────────────────────────── */

function GroupLabel({ children }: { children: React.ReactNode }) {
    return (
        <span className="text-[10px] font-semibold text-secondary uppercase tracking-widest">
            {children}
        </span>
    );
}

/* ─── Field ───────────────────────────────────────────────────────── */

function Field({ label, value, className }: {
    label: string; value: string | null | undefined; className?: string;
}) {
    return (
        <div className={cn("flex flex-col gap-0.5", className)}>
            <span className="text-[10px] font-medium text-secondary uppercase tracking-wide leading-none">
                {label}
            </span>
            <span className={cn(
                "text-xs leading-snug break-words",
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
                <span className="text-[10px] font-bold text-primary-700 uppercase tracking-widest whitespace-nowrap">
                    {title}
                </span>
                <div className="flex-1 h-px bg-primary-50/60 border-t border-default" />
            </div>
            {children}
        </div>
    );
}

/* ─── Tab content ─────────────────────────────────────────────────── */

function PersonalTab({ regTime }: { regTime: string | null }) {
    const { patientDetails: pd } = usePatientDetailsStore();
    return (
        <div className="space-y-4">
            <SectionBlock title="Contact Details">
                <InfoGrid>
                    <Field label="Phone"      value={pd.phone && formatPhone(pd.phone)} />
                    <Field label="WhatsApp"   value={pd.whatsappNo && formatPhone(pd.whatsappNo)} />
                    <Field label="Email"      value={pd.email} />
                    <Field label="Alt. Phone" value={pd.phoneSecondary && formatPhone(pd.phoneSecondary)} />
                </InfoGrid>
            </SectionBlock>

            <SectionBlock title="Personal Details">
                <InfoGrid>
                    <Field label="Occupation"      value={pd.occupation} />
                    <Field label="Marital Status"  value={pd.maritalStatus} />
                    <Field label="Menstrual Cycle" value={pd.menstrualCycle?.label} />
                </InfoGrid>
            </SectionBlock>

            <SectionBlock title="Registration">
                <InfoGrid>
                    <Field label="Mode"              value={pd.regMode} />
                    <Field label="Time"              value={regTime} />
                    <Field label="Account Created By" value={pd.accountCreatedBy} />
                </InfoGrid>
            </SectionBlock>
        </div>
    );
}

function AddressTab() {
    const { patientDetails: pd } = usePatientDetailsStore();
    return (
        <div className="space-y-4">
            <SectionBlock title="Address">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-5 gap-y-3">
                    <Field label="Address Line 1" value={pd.addressLine1} />
                    <Field label="Address Line 2" value={pd.addressLine2} />
                </div>
            </SectionBlock>
            <SectionBlock title="Location">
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

function CommentsTab() {
    const { patientDetails: pd } = usePatientDetailsStore();
    return (
        <SectionBlock title="Basic Comments">
            <Field label="Comments" value={pd.basicComments} />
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
