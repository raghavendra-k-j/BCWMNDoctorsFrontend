import { formatFullName } from "@/core/utils/name";
import { formatPhoneSafe } from "@/core/utils/phone-fmt";
import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { formatPatientId } from "@/domain/common/utils/format-user-id";
import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { useInAppMeetingStore } from "@/features/meeting/in-app";
import { joinMeetingURL } from "@/features/meeting/utils";
import { useSessionStore } from "@/features/session/context";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
import { apptMgmtNamespace } from "@/i18n/namespaces";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { ButtonGroup } from "@/ui/components/button-group";
import { ActionPopover, ActionPopoverItem } from "@/ui/components/popover";
import { cn } from "@/ui/utils/cn";
import { ChevronDown, ChevronUp, Copy, ExternalLink, RefreshCw, Video } from "lucide-react";
import React, { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ApptDateInfo } from "../components/appt-date-info";
import { ApptPersonInfoItem } from "../components/appt-person-info-item";
import { PaymentsInformation } from "../components/payment-info-card";
import { useApptDetailsStore } from "../details/context";

import { AppointmentOverviewContext, AppointmentOverviewStore, useAppointmentOverviewStore } from "./store";
import type { LastRescheduleInfo } from "@/domain/appt/models/last-reschedule-info";


//#region Main View
export default function AppointmentOverviewView() {
    const { t } = useTranslation(apptMgmtNamespace);
    const detailsStore = useApptDetailsStore();
    const sessionStore = useSessionStore();
    const storeRef = useRef<AppointmentOverviewStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new AppointmentOverviewStore({
            sessionStore: sessionStore,
            detailsStore: detailsStore,
            t: t
        });
    }

    return (
        <AppointmentOverviewContext.Provider value={storeRef.current}>
            <ViewInner />
        </AppointmentOverviewContext.Provider>
    );
}
//#endregion


//#region View Inner
function ViewInner() {
    return (
        <AdminScrollableContainer className="p-6">
            <div className="grid grid-cols-12 gap-6">
                {/* 
                  Layout Logic:
                  - Free Appointment: Details take full width (col-span-12), Payment Info hidden.
                  - Paid Appointment: Details take 7 cols, Payment Info takes 5 cols.
                */}
                <ApptContentLayout />
            </div>
        </AdminScrollableContainer>
    );
}

function ApptContentLayout() {
    const store = useAppointmentOverviewStore();
    const isFreeAppt = store.details.isFreeAppointment;

    if (isFreeAppt) {
        return (
            <div className="col-span-12 grid grid-cols-12 gap-6">
                <AppointmentDetailsCard className="col-span-12" />
                <ConsultationDetailsCard className="col-span-12" />
            </div>
        );
    }

    return (
        <>
            {/* Left Column - Appointment & Consultation Details */}
            <div className="grid grid-cols-12 gap-6 col-span-12 lg:col-span-7">
                <AppointmentDetailsCard className="col-span-12" />
                <ConsultationDetailsCard className="col-span-12" />
            </div>

            {/* Right Column - Payment Information */}
            <PaymentsInformation className="col-span-12 lg:col-span-5 self-start" />
        </>
    );
}

//#endregion


//#region Appointment Details Card
function AppointmentDetailsCard({ className }: { className?: string }) {
    const store = useAppointmentOverviewStore();
    const t = store.t;
    const slot = store.details.slotInfo;
    const doctor = store.details.doctorInfo;
    const patient = store.details.patientInfo;
    const lastRescheduleInfo = store.details.lastRescheduleInfo;

    return (
        <DetailPanelCard className={cn(className)}>

            {/* Header */}
            <DetailPanelHeader>
                <DetailPanelTitle>{t('labels.apptDetails')}</DetailPanelTitle>
            </DetailPanelHeader>

            {/* Content */}
            <DetailPanelContent className="divide-y divide-default">

                {/* Date & Time */}
                <ApptDateInfo
                    startsAt={slot.startsAt}
                    endsAt={slot.endsAt}
                    label={t('labels.datetime')}
                    trailing={lastRescheduleInfo && (
                        <Badge variant="secondary" className="gap-1">
                            <RefreshCw className="size-3" />
                            {lastRescheduleInfo.totalRescheduleCount > 1
                                ? t('labels.lastReschedule.badgeCount', { count: lastRescheduleInfo.totalRescheduleCount })
                                : t('labels.lastReschedule.badge')
                            }
                        </Badge>
                    )}
                    expandableContent={lastRescheduleInfo && (
                        <RescheduleInfoSection lastRescheduleInfo={lastRescheduleInfo} />
                    )}
                    showMoreLabel={t('labels.lastReschedule.showDetails')}
                    showLessLabel={t('labels.lastReschedule.hideDetails')}
                />

                {/* Patient Info */}
                <ApptPersonInfoItem
                    personId={patient.patientId}
                    fullName={patient.name}
                    profilePictureUrl={patient.profilePictureUrl}
                    label={t('labels.patient')}
                    subtitle={<div className="text-sm text-secondary">{t('labels.patientId')}: {formatPatientId(patient.patientId)}</div>}
                    details={[
                        { key: 'phone', label: t('labels.phone'), value: formatPhoneSafe(patient.phone) },
                        { key: 'email', label: t('labels.email'), value: patient.email },
                    ]}
                    showMoreLabel={t('labels.showDetails')}
                    showLessLabel={t('labels.hideDetails')}
                />

                {/* Doctor Info */}
                <ApptPersonInfoItem
                    personId={String(doctor.doctorId)}
                    fullName={formatFullName(doctor.firstName, doctor.lastName)}
                    profilePictureUrl={doctor.profilePictureUrl}
                    label={t('labels.doctor')}
                    subtitle={doctor.speciality && <Badge variant="secondary">{doctor.speciality}</Badge>}
                    trailing={<DoctorInfoTrailing />}
                />

            </DetailPanelContent>
        </DetailPanelCard>
    );
}
//#endregion


//#region Reschedule Info Section
interface RescheduleInfoSectionProps {
    lastRescheduleInfo: LastRescheduleInfo;
}

function RescheduleInfoSection({ lastRescheduleInfo }: RescheduleInfoSectionProps) {
    const store = useAppointmentOverviewStore();
    const t = store.t;

    const previousSlot = lastRescheduleInfo.previousSlot;
    const previousDoctor = previousSlot.doctorInfo;

    return (
        <div className="space-y-3 pt-2">
            {/* Previous Slot Info */}
            <div className="flex flex-col gap-0.5">
                <div className="text-xs text-secondary uppercase tracking-wide">
                    {t('labels.lastReschedule.previousSlot')}
                </div>
                <div className="text-sm">
                    <span className="font-medium text-default">{formatDate(previousSlot.startsAt)}</span>
                    <span className="text-secondary ml-1">
                        • {formatTime(previousSlot.startsAt)} - {formatTime(previousSlot.endsAt)}
                    </span>
                </div>
            </div>

            {/* Previous Doctor (if different) */}
            <div className="flex flex-col gap-0.5">
                <div className="text-xs text-secondary uppercase tracking-wide">
                    {t('labels.lastReschedule.previousDoctor')}
                </div>
                <div className="text-sm font-medium text-default">
                    {formatFullName(previousDoctor.firstName, previousDoctor.lastName)}
                </div>
            </div>

            {/* Reschedule Reason */}
            {lastRescheduleInfo.rescheduleReason && (
                <div className="flex flex-col gap-0.5">
                    <div className="text-xs text-secondary uppercase tracking-wide">
                        {t('labels.lastReschedule.reason')}
                    </div>
                    <div className="text-sm text-default">{lastRescheduleInfo.rescheduleReason}</div>
                </div>
            )}

            {/* Rescheduled At */}
            <div className="flex flex-col gap-0.5">
                <div className="text-xs text-secondary uppercase tracking-wide">
                    {t('labels.lastReschedule.rescheduledAt')}
                </div>
                <div className="text-sm text-secondary">
                    {formatDate(lastRescheduleInfo.rescheduledAt)} at {formatTime(lastRescheduleInfo.rescheduledAt)}
                </div>
            </div>
        </div>
    );
}
//#endregion


//#region Consultation Details Card
function ConsultationDetailsCard({ className }: { className?: string }) {
    const store = useAppointmentOverviewStore();
    const t = store.t;
    const details = store.details;

    return (
        <DetailPanelCard className={cn(className)}>

            {/* Header */}
            <DetailPanelHeader>
                <DetailPanelTitle>{t('labels.consultationDetails')}</DetailPanelTitle>
            </DetailPanelHeader>

            {/* Content */}
            <DetailPanelContent>
                {/* Grid layout for category, type, and fee - 3 cols on lg, stacks on smaller */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                    <ConsultationDetailItem
                        label={t('labels.clinicalCategory')}
                        value={details.clinicalCategory.name}
                    />
                    <ConsultationDetailItem
                        label={t('labels.apptType')}
                        value={details.apptType.name}
                    />
                    <ConsultationDetailItem
                        label={t('labels.fee')}
                        value={details.isFreeAppointment 
                            ? "Free" 
                            : (details.paymentInfo ? formatAmtWithSymbol(details.paymentInfo.totalAmount) : "-")
                        }
                    />
                </div>

                {/* Reason and Symptoms - full width since they can have longer text */}
                <ConsultationDetailItem
                    label={t('labels.reason')}
                    value={details.reason}
                />
                <ConsultationDetailItem
                    label={t('labels.symptoms')}
                    value={details.symptoms}
                />
            </DetailPanelContent>

        </DetailPanelCard>
    );
}
//#endregion


//#region Consultation Detail Item
function ConsultationDetailItem({ label, value }: { label: React.ReactNode; value?: string | null; }) {
    return (
        <div className="px-4 py-3">
            <div className="text-xs text-secondary uppercase tracking-wide">{label}</div>
            <div className="">{value || "-"}</div>
        </div>
    );
}
//#endregion



//#region Doctor Info Trailing
function DoctorInfoTrailing() {
    const store = useAppointmentOverviewStore();
    const t = store.t;
    const meetingDetails = store.details.meetingDetails;
    const inAppMeetingStore = useInAppMeetingStore();

    if (!meetingDetails || meetingDetails.participants.length === 0) {
        return null;
    }

    // Use first participant for now (typically doctor in admin context)
    const participant = meetingDetails.participants[0];
    const meetingUrl = joinMeetingURL(meetingDetails.meetingUid, {
        participantId: participant.meetingParticipantId,
        password: participant.password ?? ''
    });

    const handleJoinInNewTab = () => {
        window.open(meetingUrl, "_blank");
    };

    const handleJoinInApp = () => {
        inAppMeetingStore.joinMeeting({
            meetingLink: meetingDetails.meetingUid,
            participantId: participant.meetingParticipantId,
            password: participant.password ?? ''
        });
    };

    return (
        <ButtonGroup>

            {/* Main button - Join Meeting (opens in-app modal) */}
            <Button
                size="sm"
                onClick={handleJoinInApp}
            >
                <Video className="size-4" />
                {t('actions.joinMeeting')}
            </Button>

            {/* Dropdown trigger */}
            <ActionPopover
                trigger={
                    <Button
                        size="sm"
                        className="px-2"
                        aria-label="More join options"
                    >
                        <ChevronDown className="size-4" />
                    </Button>
                }
                align="end"
                side="bottom"
            >
                <ActionPopoverItem
                    icon={ExternalLink}
                    label={t('actions.joinMeetingNewTab')}
                    onClick={handleJoinInNewTab}
                />
                <ActionPopoverItem
                    icon={Video}
                    label={t('actions.joinMeeting')}
                    onClick={handleJoinInApp}
                />
            </ActionPopover>

        </ButtonGroup>
    );
}
//#endregion


