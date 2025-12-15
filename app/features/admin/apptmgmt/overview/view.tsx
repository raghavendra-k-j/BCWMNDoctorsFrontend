import { formatFullName } from "@/core/utils/name";
import { useInAppMeetingStore } from "@/features/meeting/in-app";
import { joinMeetingURL } from "@/features/meeting/utils";
import { useSessionStore } from "@/features/session/context";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
import { PanelCard } from "@/features/shared/components/card/panel-card";
import { apptMgmtOldNamespace } from "@/i18n/namespaces";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { ButtonGroup } from "@/ui/components/button-group";
import { ActionPopover, ActionPopoverItem } from "@/ui/components/popover";
import { cn } from "@/ui/utils/cn";
import { ChevronDown, Copy, ExternalLink, Video } from "lucide-react";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { ApptDateInfo } from "../components/appt-date-info";
import { ConsultationDetailsPanel } from "../components/consultation-details-panel";
import { ApptPersonInfoItem } from "../components/appt-person-info-item";
import { PaymentsInformation } from "../components/payment-info-card";
import { useApptDetailsStore } from "../details/context";
import { copyPatientApptLink } from "../utils/copy-patient-link";
import { AppointmentOverviewContext, useAppointmentOverviewStore } from "./context";
import { AppointmentOverviewStore } from "./store";

export default function AppointmentOverviewView() {
    const detailsStore = useApptDetailsStore();
    const storeRef = useRef<AppointmentOverviewStore | null>(null);
    const sessionStore = useSessionStore();
    if (!storeRef.current) {
        storeRef.current = new AppointmentOverviewStore({
            sessionStore: sessionStore,
            detailsStore: detailsStore
        });
    }
    return (<AppointmentOverviewContext.Provider value={storeRef.current}>
        <ViewInner />
    </AppointmentOverviewContext.Provider>);
}

function ViewInner() {
    const store = useAppointmentOverviewStore();
    return (<AdminScrollableContainer className="p-6">
        <div className="grid grid-cols-12 gap-6">
            <div className="grid grid-cols-12 gap-6 col-span-12 lg:col-span-7">
                {/* <ActionHeader className="col-span-12" /> */}
                <AppointmentDetails className="col-span-12" />
                <ConsulationDetails className="col-span-12" />
            </div>
            <PaymentsInformation className="col-span-12 lg:col-span-5 self-start" />
        </div>
    </AdminScrollableContainer>);
}



function ConsulationDetails({ className }: { className?: string }) {
    const store = useAppointmentOverviewStore();
    const details = store.details;
    return (<ConsultationDetailsPanel
        className={cn(className)}
        specialty={details.consultationType}
        reason={details.reason}
        symptoms={details.symptoms}
    />);
}


function ActionHeader({ className }: { className?: string }) {
    const store = useAppointmentOverviewStore();
    return (<PanelCard className={cn("p-6", className)}>
        <div className="flex gap-3">
            {store.showJoinMeeting && (<Button>
                <Video className="size-4" />
                Join Meeting
            </Button>)}
            {store.showCancel && (<Button
                onClick={() => store.detailsStore.setCancelDialogOpen(true)}
                variant={"outline"}
            >
                Cancel Appointment
            </Button>)}
            {store.showReschedule && (<Button
                onClick={() => store.detailsStore.setRescheduleDialogOpen(true)}
                variant={"outline"}
            >
                Reschedule Appointment
            </Button>)}
        </div>
    </PanelCard>);
}


function AppointmentDetails({ className }: { className?: string }) {
    const { t } = useTranslation(apptMgmtOldNamespace);
    const store = useAppointmentOverviewStore();
    const detailsStore = useApptDetailsStore();
    const slot = store.details.slotInfo;
    const doctor = store.details.doctorInfo;
    const patient = store.details.patientInfo;

    const handleCopyPatientLink = () => {
        copyPatientApptLink(detailsStore);
    };

    return (
        <DetailPanelCard className={cn(className)}>
            <DetailPanelHeader>
                <DetailPanelTitle>Appointment Details</DetailPanelTitle>
            </DetailPanelHeader>
            <DetailPanelContent className="divide-y divide-default">
                <ApptDateInfo
                    startsAt={slot.startsAt}
                    endsAt={slot.endsAt}
                    label={t('labels.datetime')}
                />
                <ApptPersonInfoItem
                    personId={patient.patientId}
                    fullName={patient.name}
                    label={t('labels.patient')}
                    trailing={<PatientInfoTrailing />}
                />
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

function DoctorInfoTrailing() {
    const store = useAppointmentOverviewStore();
    const meetingDetails = store.details.meetingDetails;
    const inAppMeetingStore = useInAppMeetingStore();

    if (!meetingDetails) {
        return null;
    }

    const meetingUrl = joinMeetingURL(meetingDetails.doctorLink);

    const handleJoinInNewTab = () => {
        window.open(meetingUrl, "_blank");
    };

    const handleJoinInApp = () => {
        inAppMeetingStore.joinMeeting({
            meetingLink: meetingDetails.doctorLink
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
                Join Meeting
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
                    label="Join Meeting in New Tab"
                    onClick={handleJoinInNewTab}
                />
                <ActionPopoverItem
                    icon={Video}
                    label="Join Meeting"
                    onClick={handleJoinInApp}
                />
            </ActionPopover>
        </ButtonGroup>
    );
}

function PatientInfoTrailing() {
    const store = useAppointmentOverviewStore();
    const details = store.details;
    const meetingDetails = details.meetingDetails;
    if (!meetingDetails) {
        return null;
    }
    return (
        <Button
            variant="outline"
            size={"sm"}
            onClick={() => window.open(joinMeetingURL(meetingDetails.patientLink), "_blank")}
        >
            <Copy className="size-4" />
            Copy Patient's Link
        </Button>
    );
}