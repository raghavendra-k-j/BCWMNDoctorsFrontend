import { useSessionStore } from "@/features/session/context";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
import { PanelCard } from "@/features/shared/components/card/panel-card";
import { Button } from "@/ui/components/button";
import { copyPatientLinkFromAppointment } from "../utils/copy-patient-link";
import { joinMeeting } from "../utils/join-meeting";
import { cn } from "@/ui/utils/cn";
import { Copy, Video } from "lucide-react";
import { useRef } from "react";
import { AppointmentSlotInfoCompact } from "../components/appointment-slot-info-compact";
import { ConsultationDetailsPanel } from "../components/consultation-details-panel";
import { DoctorInfoCompact } from "../components/doctor-info-compact";
import { PatientInfoCompact } from "../components/patient-info-compact";
import { PaymentInfoItem } from "../components/payment-info-item";
import { useAppointmentDetailsStore } from "../context";
import { AppointmentOverviewContext, useAppointmentOverviewStore } from "./context";
import { AppointmentOverviewStore } from "./store";

export default function AppointmentOverviewView() {
    const detailsStore = useAppointmentDetailsStore();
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
        specialty={details.consultationSpecialty.label}
        reason={details.reason}
        symptoms={details.symptoms}
    />);
}


function ActionHeader({ className }: { className?: string }) {
    const store = useAppointmentOverviewStore();
    return (<PanelCard className={cn("p-6", className)}>
        <div className="flex gap-3">
            {!store.showJoinMeeting && (<Button>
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
    const detailsStore = useAppointmentDetailsStore();
    const slot = store.details.appointmentSlot;
    const doctor = store.details.doctor;
    const patient = store.details.patient;

    const handleCopyPatientLink = () => {
        copyPatientLinkFromAppointment(detailsStore);
    };

    return (
        <DetailPanelCard className={cn(className)}>
            <DetailPanelHeader>
                <DetailPanelTitle>Appointment Details</DetailPanelTitle>
            </DetailPanelHeader>
            <DetailPanelContent className="divide-y divide-default">
                <AppointmentSlotInfoCompact
                    date={slot.date}
                    startTime={slot.startTime}
                    endTime={slot.endTime}
                />
                <PatientInfoCompact
                    id={patient.id}
                    name={patient.name}
                    trailing={
                        <Button
                            variant="outline"
                            size={"sm"}
                            onClick={handleCopyPatientLink}
                        >
                            <Copy className="size-4" />
                            Copy Patient's Link
                        </Button>
                    }
                />
                <DoctorInfoCompact
                    id={doctor.id}
                    fullName={doctor.fullName}
                    photoUrl={doctor.photoUrl}
                    specialization="General Medicine"
                    trailing={<DoctorInfoTrailing />}
                />
            </DetailPanelContent>
        </DetailPanelCard>
    );
}


function DoctorInfoTrailing() {
    const store = useAppointmentOverviewStore();
    if (!store.showJoinMeeting) {
        return null;
    }
    return (
        <Button
            size={"sm"}
            onClick={joinMeeting}
        >
            <Video className="size-4" />
            Join Meeting
        </Button>
    );
}


function PaymentsInformation({ className }: { className?: string }) {
    const store = useAppointmentOverviewStore();
    return (
        <DetailPanelCard className={cn("", className)}>
            <DetailPanelHeader>
                <DetailPanelTitle>Payments Information</DetailPanelTitle>
            </DetailPanelHeader>
            <DetailPanelContent>
                <PaymentInfoItem
                    label="Consultation Fee"
                    value="₹100.00"
                />
                <PaymentInfoItem
                    label="Taxes"
                    value="₹0.00"
                />
                <PaymentInfoItem
                    label="Grand Total"
                    value="₹100.00"
                    labelClassName="text-sm font-semibold"
                    valueClassName="text-lg font-bold"
                />
            </DetailPanelContent>
        </DetailPanelCard>
    );
}