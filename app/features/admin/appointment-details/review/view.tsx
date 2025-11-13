import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { Button } from "@/ui/components/button";
import { Separator } from "@/ui/components/separator";
import { Skeleton } from "@/ui/components/skeleton";
import { Observer } from "mobx-react-lite";
import { useEffect } from "react";
import { AppointmentSlotInfoCompact } from "../components/appointment-slot-info-compact";
import { ConsultationDetailsPanel } from "../components/consultation-details-panel";
import { CreateAppointmentFooter } from "../components/create-appointment-footer";
import { DoctorInfoCompact } from "../components/doctor-info-compact";
import { PatientInfoCompact } from "../components/patient-info-compact";
import { PaymentInfoItem } from "../components/payment-info-item";
import { useCreateAppointmentStore } from "../create/context";
import { ReviewContext, useReviewStore } from "./context";

export function ReviewView() {
    const parentStore = useCreateAppointmentStore();
    return (<ReviewContext.Provider value={parentStore.confirmationStore}>
        <ReviewViewInner />
    </ReviewContext.Provider>);
}

function ReviewViewInner() {
    const store = useReviewStore();

    useEffect(() => {
        store.loadPaymentDetails();
    }, [store])


    return (
        <AdminFixedContainer>

            {/* Main Content */}
            <AdminScrollableContainer className="p-6">
                {/* Main Content Grid */}
                <div className="grid grid-cols-12 gap-6">
                    {/* Left Side - Appointment & Consultation Details */}
                    <div className="col-span-12 lg:col-span-7 space-y-6">
                        <AppointmentDetailsCard />
                        <ConsultationDetailsPanel
                            specialty={store.parentStore.consultationDetailsStore.specialities.find(s => s.value === store.parentStore.consultationDetailsStore.speciality.value?.value)!.label}
                            reason={store.parentStore.consultationDetailsStore.reason.value}
                            symptoms={store.parentStore.consultationDetailsStore.symptoms.value}
                        />
                    </div>

                    {/* Right Side - Payment Summary */}
                    <div className="col-span-12 lg:col-span-5">
                        <PaymentCard />
                    </div>
                </div>
            </AdminScrollableContainer>

            {/* Footer */}
            <Observer>
                {() => (<CreateAppointmentFooter>
                    <Button
                        variant="outline"
                        onClick={() => store.backToConsultationDetails()}
                    >
                        Back
                    </Button>
                    <Button
                        loading={store.createState.isLoading}
                        onClick={() => store.createAppointment()}>
                        Create Appointment
                    </Button>
                </CreateAppointmentFooter>)}
            </Observer>

        </AdminFixedContainer>
    );
}


function AppointmentDetailsCard() {
    const store = useReviewStore();
    const parentStore = store.parentStore;
    const appointmentDate = parentStore.appointmentDate;
    const selectedSlot = parentStore.selectedSlot!;
    const selectedPatient = parentStore.selectedPatient!;
    const doctor = selectedSlot.item.doctor;

    return (
        <DetailPanelCard>

            {/* Header */}
            <DetailPanelHeader>
                <DetailPanelTitle>Appointment Details</DetailPanelTitle>
            </DetailPanelHeader>


            <DetailPanelContent>

                {/* Doctor Information */}
                <DoctorInfoCompact
                    id={doctor.id}
                    fullName={doctor.fullName}
                    photoUrl={doctor.photoUrl}
                    specialization={doctor.specialization}
                    // consultationFee={doctor.consultationFee.value}
                />

                <Separator />

                {/* Patient Information */}
                <PatientInfoCompact
                    id={selectedPatient.patientId}
                    name={selectedPatient.name}
                    phone={selectedPatient.phone}
                    email={selectedPatient.email}
                />

                <Separator />

                {/* Date & Time Information */}
                <AppointmentSlotInfoCompact
                    date={appointmentDate}
                    startTime={selectedSlot.slot.startTime}
                    endTime={selectedSlot.slot.endTime}
                />

            </DetailPanelContent>
        </DetailPanelCard>
    );
}

function PaymentCard() {
    const store = useReviewStore();
    return (<DetailPanelCard>
        <DetailPanelHeader>
            <DetailPanelTitle>Payment Summary</DetailPanelTitle>
        </DetailPanelHeader>
        <DetailPanelContent>
            <Observer>
                {() => {
                    const paymentState = store.paymentInfoState;
                    if (paymentState.isLoading) {
                        return (<PaymentInfoLoader />);
                    }
                    else if (paymentState.isError) {
                        return (<AdminPageError
                            appError={paymentState.error}
                            onRetry={() => store.loadPaymentDetails()}
                        />);
                    }
                    else if (paymentState.isLoaded) {
                        return (<PaymentInfoContent />);
                    }
                    return null;
                }}
            </Observer>
        </DetailPanelContent>
    </DetailPanelCard>);
}



function PaymentInfoLoader() {
    return (
        <div className="divide-y divide-neutral-200">
            {/* Consultation Fee skeleton */}
            <div className="flex items-center justify-between py-2 px-4">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-16" />
            </div>
            {/* Taxes skeleton */}
            <div className="flex items-center justify-between py-2 px-4">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-16" />
            </div>
            {/* Grand Total skeleton */}
            <div className="flex items-center justify-between py-2 px-4">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-5 w-18" />
            </div>
        </div>
    );
}


function PaymentInfoContent() {
    const store = useReviewStore();
    const paymentInfo = store.paymentInfo;
    return (
        <div className="divide-y divide-neutral-200">
            <PaymentInfoItem
                label="Consultation Fee"
                value={formatAmtWithSymbol(paymentInfo.subtotal)}
            />
            <PaymentInfoItem
                label={`Taxes (${paymentInfo.taxDetails.label} ${paymentInfo.taxDetails.percentage}%)`}
                value={formatAmtWithSymbol(paymentInfo.taxDetails.getTotalTax())}
            />
            <PaymentInfoItem
                label="Grand Total"
                value={formatAmtWithSymbol(paymentInfo.totalAmount)}
                labelClassName="text-sm font-semibold"
                valueClassName="text-lg font-bold"
            />
        </div>
    );
}