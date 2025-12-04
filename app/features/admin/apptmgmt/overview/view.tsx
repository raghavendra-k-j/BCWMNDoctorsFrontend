import { formatFullName } from "@/core/utils/name";
import { useSessionStore } from "@/features/session/context";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
import { PanelCard } from "@/features/shared/components/card/panel-card";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { Copy, Video } from "lucide-react";
import { useRef } from "react";
import { AppointmentSlotInfoCompact } from "../components/appointment-slot-info-compact";
import { ConsultationDetailsPanel } from "../components/consultation-details-panel";
import { DoctorInfoItemView } from "../components/doctor-info-item-view";
import { PatientInfoItemView } from "../components/patient-info-item-view";
import { PaymentsInformation } from "../components/payment-info-card";
import { useApptDetailsStore } from "../details/context";
import { copyPatientApptLink } from "../utils/copy-patient-link";
import { AppointmentOverviewContext, useAppointmentOverviewStore } from "./context";
import { AppointmentOverviewStore } from "./store";
import { joinMeetingURL } from "@/features/meeting/utils";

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
                <AppointmentSlotInfoCompact
                    startsAt={slot.startsAt}
                    endsAt={slot.endsAt}
                />
                <PatientInfoItemView
                    patientId={patient.patientId}
                    name={patient.name}
                    trailing={<PatientInfoTrailing />}
                />
                <DoctorInfoItemView
                    doctorId={doctor.doctorId}
                    fullName={formatFullName(doctor.firstName, doctor.lastName)}
                    profilePictureUrl={doctor.profilePictureUrl}
                    specialization={doctor.speciality}
                    trailing={<DoctorInfoTrailing />}
                />
            </DetailPanelContent>
        </DetailPanelCard>
    );
}

function DoctorInfoTrailing() {
    const store = useAppointmentOverviewStore();
    const meetingDetails = store.details.meetingDetails;
    if (!meetingDetails) {
        return null;
    }
    return (
        <Button
            size={"sm"}
            onClick={() => window.open(joinMeetingURL(meetingDetails.hostLink), "_blank")}
        >
            <Video className="size-4" />
            Join Meeting
        </Button>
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
            onClick={() => window.open(joinMeetingURL(meetingDetails.participantLink), "_blank")}
        >
            <Copy className="size-4" />
            Copy Patient's Link
        </Button>
    );
}