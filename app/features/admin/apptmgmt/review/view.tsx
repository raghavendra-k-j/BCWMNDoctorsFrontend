import { formatFullName } from "@/core/utils/name";
import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
import { apptMgmtNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { Separator } from "@/ui/components/separator";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { AppointmentSlotInfoCompact } from "../components/appointment-slot-info-compact";
import { ConsultationDetailsPanel } from "../components/consultation-details-panel";
import { CreateApptFooter } from "../components/create-appt-components";
import { DoctorInfoItemView } from "../components/doctor-info-item-view";
import { PatientInfoItemView } from "../components/patient-info-item-view";
import { useCreateApptStore } from "../create/store";
import { ReviewContext, useReviewStore } from "./store";

export function ConfirmCreateApptView() {
    const { t } = useTranslation([apptMgmtNamespace]);
    const parentStore = useCreateApptStore();
    const store = parentStore.confirmationStore;
    const consulatonDetailsStore = parentStore.consultationDetailsStore;

    return (<ReviewContext.Provider value={store}>
        <AdminFixedContainer>
            <AdminScrollableContainer className="p-6">

                {/* Main Content Grid */}
                <div className="grid grid-cols-12 gap-6">
                    {/* Left Side - Appointment Details */}
                    <div className="col-span-12 lg:col-span-6">
                        <AppointmentDetailsCard />
                    </div>

                    {/* Right Side - Consultation Details with Payment Info */}
                    <div className="col-span-12 lg:col-span-6">
                        <ConsultationDetailsPanel
                            clinicalCategory={consulatonDetailsStore.clinicalCategory.value!.name}
                            reason={consulatonDetailsStore.reason.value}
                            symptoms={consulatonDetailsStore.symptoms.value}
                            appointmentType={consulatonDetailsStore.apptType.value?.name}
                            fee={consulatonDetailsStore.fee.value}
                        />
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
                        {t('review.actions.back')}
                    </Button>
                    <Button
                        loading={store.createState.isLoading}
                        onClick={() => store.createAppointment()}>
                        {t('review.actions.create')}
                    </Button>
                </CreateApptFooter>)}
            </Observer>

        </AdminFixedContainer>
    </ReviewContext.Provider>);
}




function AppointmentDetailsCard() {
    const { t } = useTranslation([apptMgmtNamespace]);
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
                <DetailPanelTitle>{t('review.title')}</DetailPanelTitle>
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
                    startsAt={selectedSlot.slot.startsAt}
                    endsAt={selectedSlot.slot.endsAt}
                />

            </DetailPanelContent>
        </DetailPanelCard>
    );
}