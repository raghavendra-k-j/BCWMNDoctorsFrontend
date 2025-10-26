// import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
// import { Amount } from "@/domain/payments/models/amount";
// import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
// import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
// import { Badge } from "@/ui/components/badge";
// import { Button } from "@/ui/components/button";
// import { Separator } from "@/ui/components/separator";
// import { cn } from "@/ui/utils/cn";
// import React, { useRef, useState } from "react";
// import { AppointmentSlotInfoCompact } from "../components/appointment-slot-info-compact";
// import { ConsultationDetailsPanel } from "../components/consultation-details-panel";
// import { DoctorInfoCompact } from "../components/doctor-info-compact";
// import { PatientInfoCompact } from "../components/patient-info-compact";
// import { PaymentInfoItem } from "../components/payment-info-item";
// import { CancelAppointmentDialog } from "../cancel/view";
// import { CancelAppointmentContext } from "../cancel/context";
// import { CancelAppointmentStore } from "../cancel/store";
// import { RescheduleAppointmentDialog } from "../reschedule/view";
// import { RescheduleAppointmentContext } from "../reschedule/context";
// import { RescheduleAppointmentStore } from "../reschedule/store";
// import { useAppointmentDetailsStore } from "../context";

import { useSessionStore } from "@/features/session/context";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
import { PanelCard } from "@/features/shared/components/card/panel-card";
import { Button } from "@/ui/components/button";
import { cn } from "@/ui/utils/cn";
import { Calendar, Video, X } from "lucide-react";
import { useRef } from "react";
import { AppointmentSlotInfoCompact } from "../components/appointment-slot-info-compact";
import { ConsultationDetailsPanel } from "../components/consultation-details-panel";
import { DoctorInfoCompact } from "../components/doctor-info-compact";
import { PatientInfoCompact } from "../components/patient-info-compact";
import { PaymentInfoItem } from "../components/payment-info-item";
import { useAppointmentDetailsStore } from "../context";
import { AppointmentOverviewContext, useAppointmentOverviewStore } from "./context";
import { AppointmentOverviewStore } from "./store";

// export default function AppointmentOverviewView() {
//     return <AppointmentOverviewViewInner />;
// }

// function AppointmentOverviewViewInner() {
//     const store = useAppointmentDetailsStore();
//     const details = store.details;
//     const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
//     const [isRescheduleDialogOpen, setIsRescheduleDialogOpen] = useState(false);
//     const cancelStoreRef = useRef<CancelAppointmentStore | null>(null);
//     const rescheduleStoreRef = useRef<RescheduleAppointmentStore | null>(null);

//     if (!cancelStoreRef.current) {
//         cancelStoreRef.current = new CancelAppointmentStore();
//     }

//     if (!rescheduleStoreRef.current) {
//         rescheduleStoreRef.current = new RescheduleAppointmentStore();
//     }

//     return (
//         <CancelAppointmentContext.Provider value={cancelStoreRef.current}>
//             <RescheduleAppointmentContext.Provider value={rescheduleStoreRef.current}>
//                 <AdminFixedContainer>
//             {/* Main Content */}
//             <AdminScrollableContainer className="p-6">
//                 {/* Main Content Grid */}
//                 <div className="grid grid-cols-12 gap-6">
//                     {/* Left Side - Appointment & Consultation Details */}
//                     <div className="col-span-12 lg:col-span-7 space-y-6">
//                         <AppointmentDetailsCard onCancelClick={() => setIsCancelDialogOpen(true)} onRescheduleClick={() => setIsRescheduleDialogOpen(true)} />
//                         <ConsultationDetailsPanel
//                             specialty={details.consultationSpecialty.label}
//                             reason={details.reason}
//                             symptoms={details.symptoms}
//                         />
//                     </div>

//                     {/* Right Side - Payment Summary */}
//                     <div className="col-span-12 lg:col-span-5">
//                         <PaymentCard />
//                     </div>
//                 </div>
//             </AdminScrollableContainer>

//             <CancelAppointmentDialog
//                 open={isCancelDialogOpen}
//                 onOpenChange={setIsCancelDialogOpen}
//                 appointmentStatus={details.status}
//             />
//             <RescheduleAppointmentDialog
//                 open={isRescheduleDialogOpen}
//                 onOpenChange={setIsRescheduleDialogOpen}
//             />
//         </AdminFixedContainer>
//         </RescheduleAppointmentContext.Provider>
//         </CancelAppointmentContext.Provider>
//     );
// }

// function AppointmentDetailsCard({ onCancelClick, onRescheduleClick }: { onCancelClick: () => void; onRescheduleClick: () => void }) {
//     const store = useAppointmentDetailsStore();
//     const details = store.details;
//     const appointmentSlot = details.appointmentSlot;
//     const patient = details.patient;
//     const doctor = details.doctor;

//     return (
//         <DetailPanelCard>
//             {/* Header */}
//             <DetailPanelHeader>
//                 <DetailPanelTitle>Appointment Details</DetailPanelTitle>
//             </DetailPanelHeader>

//             <DetailPanelContent>
//                 {/* Doctor Information */}
//                 <DoctorInfoCompact
//                     id={doctor.id}
//                     fullName={doctor.fullName}
//                     photoUrl={doctor.photoUrl}
//                     specialization="General Medicine"
//                     consultationFee={100}
//                 />

//                 <Separator />

//                 {/* Patient Information */}
//                 <PatientInfoCompact
//                     id={patient.id}
//                     fullName={patient.name}
//                     phone={null}
//                     email="patient@example.com"
//                 />

//                 <Separator />

//                 {/* Date & Time Information */}
//                 <AppointmentSlotInfoCompact
//                     date={appointmentSlot.date}
//                     startTime={appointmentSlot.startTime}
//                     endTime={appointmentSlot.endTime}
//                 />

//                 <Separator />

//                 {/* Actions */}
//                 <div className="px-4 py-3">
//                     <div className="flex items-center gap-3">
//                         <Button variant="destructive-outline" size="sm" onClick={onCancelClick}>
//                             Cancel Appointment
//                         </Button>
//                         <Button variant="outline" size="sm" onClick={onRescheduleClick}>
//                             Reschedule Appointment
//                         </Button>
//                     </div>
//                 </div>

//             </DetailPanelContent>
//         </DetailPanelCard>
//     );
// }

// function PaymentCard() {
//     const store = useAppointmentDetailsStore();
//     const details = store.details;

//     return (
//         <DetailPanelCard>
//             <DetailPanelHeader>
//                 <DetailPanelTitle>Payment Summary</DetailPanelTitle>
//             </DetailPanelHeader>
//             <DetailPanelContent>
//                 <div className="divide-y divide-neutral-200">
//                     <PaymentInfoItem
//                         label="Consultation Fee"
//                         value={formatAmtWithSymbol(Amount.fromValue(100))}
//                     />
//                     <PaymentInfoItem
//                         label="Payment Status"
//                         value={<Badge variant={details.paymentStatus.value === "paid" ? "default" : "destructive"}>
//                             {details.paymentStatus.label}
//                         </Badge>}
//                     />
//                     <PaymentInfoItem
//                         label="Grand Total"
//                         value={formatAmtWithSymbol(Amount.fromValue(100))}
//                         labelClassName="text-sm font-semibold"
//                         valueClassName="text-lg font-bold"
//                     />
//                 </div>
//             </DetailPanelContent>
//         </DetailPanelCard>
//     );
// }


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
                <ActionHeader className="col-span-12" />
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
            {store.showJoinMeeting && (<Button><Video className="size-4" />Join Meeting</Button>)}
            {store.showCancel && (<Button
                onClick={() => store.detailsStore.setCancelDialogOpen(true)}
                variant={"destructive-outline"}>
                <X className="size-4" />
                Cancel Appointment
            </Button>)}
            {store.showReschedule && (<Button
                onClick={() => store.detailsStore.setRescheduleDialogOpen(true)}
                variant={"outline"}>
                <Calendar className="size-4" />
                Reschedule Appointment
            </Button>)}
        </div>
    </PanelCard>);
}


function AppointmentDetails({ className }: { className?: string }) {
    const store = useAppointmentOverviewStore();
    const slot = store.details.appointmentSlot;
    const doctor = store.details.doctor;
    const patient = store.details.patient;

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
                />
                <DoctorInfoCompact
                    id={doctor.id}
                    fullName={doctor.fullName}
                    photoUrl={doctor.photoUrl}
                    specialization="General Medicine"
                    consultationFee={100}
                />
            </DetailPanelContent>
        </DetailPanelCard>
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