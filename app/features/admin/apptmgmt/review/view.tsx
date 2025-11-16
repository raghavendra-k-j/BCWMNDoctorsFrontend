import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { Amount } from "@/domain/payments/models/amount";
import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { Button } from "@/ui/components/button";
import { Separator } from "@/ui/components/separator";
import { Skeleton } from "@/ui/components/skeleton";
import { SelectField } from "@/ui/components/select-field/select-field";
import { InputValue } from "@/ui/utils/input-value";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { AppointmentSlotInfoCompact } from "../components/appointment-slot-info-compact";
import { ConsultationDetailsPanel } from "../components/consultation-details-panel";
import { CreateApptFooter } from "../components/create-appt-components";
import { DoctorInfoItemView } from "../components/doctor-info-item-view";
import { PatientInfoItemView } from "../components/patient-info-item-view";
import { PaymentInfoItem } from "../components/payment-info-item";
import { useCreateApptStore } from "../create/store";
import { ReviewContext, useReviewStore } from "./store";
import { formatFullName } from "@/core/utils/name";
import type { DoctorFeeListItem } from "@/domain/usermgmt/models/doctor-fee-list-item";

export function ConfirmCreateApptView() {
    const parentStore = useCreateApptStore();
    const store = parentStore.confirmationStore;
    const consulatonDetailsStore = parentStore.consultationDetailsStore;

    return (<ReviewContext.Provider value={store}>
        <AdminFixedContainer>
            <AdminScrollableContainer className="p-6">

                {/* Main Content Grid */}
                <div className="grid grid-cols-12 gap-6">
                    {/* Left Side - Appointment & Consultation Details */}
                    <div className="col-span-12 lg:col-span-7 space-y-6">
                        <AppointmentDetailsCard />

                        {/* Consulation Details */}
                        <ConsultationDetailsPanel
                            specialty={consulatonDetailsStore.speciality.value!.label}
                            reason={consulatonDetailsStore.reason.value}
                            symptoms={consulatonDetailsStore.symptoms.value}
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
                {() => (<CreateApptFooter>
                    <Button
                        variant="outline"
                        onClick={() => store.gotoConsulationDetails()}
                    >
                        Back
                    </Button>
                    <Button
                        loading={store.createState.isLoading}
                        onClick={() => store.createAppointment()}>
                        Create Appointment
                    </Button>
                </CreateApptFooter>)}
            </Observer>

        </AdminFixedContainer>
    </ReviewContext.Provider>);
}




function AppointmentDetailsCard() {
    const store = useReviewStore();
    const parentStore = store.parentStore;
    const appointmentDate = parentStore.appointmentDate;
    const selectedSlot = parentStore.selectedSlot!;
    const selectedPatient = parentStore.selectedPatient!;
    const doctor = selectedSlot.doctor;

    return (
        <DetailPanelCard>

            {/* Header */}
            <DetailPanelHeader>
                <DetailPanelTitle>Appointment Details</DetailPanelTitle>
            </DetailPanelHeader>


            <DetailPanelContent>

                {/* Doctor Information */}
                <DoctorInfoItemView
                    doctorId={doctor.doctorId}
                    fullName={formatFullName(doctor.firstName, doctor.lastName)}
                    profilePictureUrl={doctor.profilePictureUrl}
                    specialization={doctor.specialization}
                />

                <Separator />

                {/* Patient Information */}
                <PatientInfoItemView
                    patientId={selectedPatient.patientId}
                    name={selectedPatient.name}
                    phone={selectedPatient.phone}
                    email={selectedPatient.email}
                />

                <Separator />

                {/* Date & Time Information */}
                <AppointmentSlotInfoCompact
                    date={appointmentDate}
                    startsAt={selectedSlot.slot.startsAt}
                    endsAt={selectedSlot.slot.endsAt}
                />

            </DetailPanelContent>
        </DetailPanelCard>
    );
}

/* 
import { cn } from "@/ui/utils/cn";
import React from "react";

interface PaymentInfoItemProps {
    label: React.ReactNode;
    value?: React.ReactNode;
    labelClassName?: string;
    valueClassName?: string;
    containerClassName?: string;
}

export function PaymentInfoItem({ label, value, labelClassName = "text-sm", valueClassName = "text-sm font-semibold", containerClassName }: PaymentInfoItemProps) {
    return (
        <div className={cn("flex items-center justify-between py-2 px-4", containerClassName)}>
            <div className={cn(labelClassName)}>{label}</div>
            <div className={cn(valueClassName)}>{value || "-"}</div>
        </div>
    );
}
*/

function PaymentCard() {
    const store = useReviewStore();
    const feeType = store.selectedFeeType;
    const customFeeAmount = store.parentStore.consultationDetailsStore.customFeeAmount.value;
    return (<DetailPanelCard>
        <DetailPanelHeader>
            <DetailPanelTitle>Payment Summary</DetailPanelTitle>
        </DetailPanelHeader>
        <DetailPanelContent>
            <PaymentInfoItem
                label={"Fee Type"}
                value={feeType.feeType}
            />
            <PaymentInfoItem
                label={"Amount"}
                value={feeType.isCustom ? formatAmtWithSymbol(Number(customFeeAmount)) : formatAmtWithSymbol(feeType.amount)}
            />
        </DetailPanelContent>
    </DetailPanelCard>);
}
