import { ConsultationDetails } from "@/features/common/apptmgmt/components/consulation-details";
import { CreateApptDetailsView } from "@/features/common/apptmgmt/create/components/create-appt-details-view";
import { CreateApptFooter } from "@/features/common/apptmgmt/create/components/create-appt-footer";
import { AdminContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { baseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { Observer } from "mobx-react-lite";
import { useCreateApptStore } from "../store";
import { ConfirmCreateApptContext } from "../stores/review-store";

export function ConfirmCreateApptView() {
    const parentStore = useCreateApptStore();
    const store = parentStore.confirmationStore;
    const selectedSlot = store.slotSelectionStore.selectedSlot!;
    const consultationDetailsStore = parentStore.consultationDetailsStore;
    const doctor = selectedSlot.doctor;
    const patient = store.slotSelectionStore.selectedPatient!;
    const slot = selectedSlot.slot;

    return (<ConfirmCreateApptContext.Provider value={store}>
        <AdminContainer scrollable={false}>
            <AdminContainer className="p-6">
                <div className="grid grid-cols-12 gap-6">
                    <div className="col-span-12 lg:col-span-6">
                        <CreateApptDetailsView
                            doctorId={doctor.doctorId}
                            doctorSalutation={doctor.salutation}
                            doctorFirstName={doctor.firstName}
                            doctorLastName={doctor.lastName}
                            doctorSpeciality={doctor.speciality}
                            doctorProfilePictureUrl={doctor.profilePictureUrl}
                            patientId={patient.patientId}
                            patientName={patient.name}
                            patientProfilePictureUrl={patient.profilePictureUrl}
                            apptStartDate={slot.startsAt}
                            apptEndDate={slot.endsAt}
                            t={store.t}
                        />
                    </div>
                    <div className="col-span-12 lg:col-span-6">
                        <ConsultationDetails
                            clinicalCategory={consultationDetailsStore.clinicalCategory.value!}
                            apptType={consultationDetailsStore.apptType.value!}
                            reason={consultationDetailsStore.reason.value}
                            symptoms={consultationDetailsStore.symptoms.value}
                            totalAmount={consultationDetailsStore.fee.value ? Number(consultationDetailsStore.fee.value) : null}
                            t={store.t}
                        />
                    </div>
                </div>
            </AdminContainer>

            <Observer>
                {() => (<CreateApptFooter>
                    <Button
                        variant="outline"
                        onClick={() => store.gotoConsulationDetails()}
                    >
                        {store.t('actions.back', { ns: baseNamespace })}
                    </Button>
                    <Button
                        loading={store.createState.isLoading}
                        onClick={() => store.createAppointment()}>
                        {store.t('confirmAppt.actionConfirm')}
                    </Button>
                </CreateApptFooter>)}
            </Observer>

        </AdminContainer>
    </ConfirmCreateApptContext.Provider>);
}
