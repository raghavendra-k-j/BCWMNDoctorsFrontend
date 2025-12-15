import { formatDate } from "@/core/utils/date-fmt";
import { formatFullName } from "@/core/utils/name";
import { formatPhoneSafe } from "@/core/utils/phone-fmt";
import { formatAmtWithSymbol } from "@/domain/common/utils/amount-fmt";
import { formatPatientId } from "@/domain/common/utils/format-user-id";
import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
import { baseNamespace } from "@/i18n/namespaces";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { Separator } from "@/ui/components/separator";
import { Observer } from "mobx-react-lite";
import { ApptDateInfo } from "../components/appt-date-info";
import { ApptPersonInfoItem } from "../components/appt-person-info-item";
import { CreateApptFooter } from "../components/create-appt-components";
import { useCreateApptStore } from "../create/store";
import { ConfirmCreateApptContext, useConfirmCreateApptStore } from "./store";

//#region Main View
export function ConfirmCreateApptView() {
    const parentStore = useCreateApptStore();
    const store = parentStore.confirmationStore;

    return (<ConfirmCreateApptContext.Provider value={store}>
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
                        <ConsultationDetailsCard />
                    </div>

                </div>
            </AdminScrollableContainer>

            {/* Footer Actions */}
            <ReviewFooter />

        </AdminFixedContainer>
    </ConfirmCreateApptContext.Provider>);
}
//#endregion


//#region Footer
function ReviewFooter() {
    const store = useConfirmCreateApptStore();
    const t = store.t;
    return (<Observer>
        {() => (<CreateApptFooter>
            <Button
                variant="outline"
                onClick={() => store.gotoConsulationDetails()}
            >
                {t('actions.back', { ns: baseNamespace })}
            </Button>
            <Button
                loading={store.createState.isLoading}
                onClick={() => store.createAppointment()}>
                {t('confirmAppt.actionConfirm')}
            </Button>
        </CreateApptFooter>)}
    </Observer>);
}
//#endregion


//#region Appointment Details Card
function AppointmentDetailsCard() {
    const store = useConfirmCreateApptStore();
    const t = store.t;

    const selectedSlot = store.slotSelectionStore.selectedSlot!;
    const doctor = selectedSlot.doctor;
    const patient = store.slotSelectionStore.selectedPatient!;
    const slotInfo = selectedSlot.slot;

    return (
        <DetailPanelCard>

            {/* Header */}
            <DetailPanelHeader>
                <DetailPanelTitle>{t('labels.apptDetails')}</DetailPanelTitle>
            </DetailPanelHeader>

            <DetailPanelContent>

                {/* Doctor Information */}
                <ApptPersonInfoItem
                    personId={doctor.doctorId}
                    fullName={formatFullName(doctor.firstName, doctor.lastName)}
                    profilePictureUrl={serverFileUrlSafe(doctor.profilePictureUrl)}
                    label={t('labels.doctor')}
                    subtitle={doctor.specialization && <Badge variant="secondary">{doctor.specialization}</Badge>}
                />


                {/* Patient Information */}
                <ApptPersonInfoItem
                    personId={patient.patientId}
                    fullName={patient.name}
                    profilePictureUrl={serverFileUrlSafe(patient.profilePictureUrl)}
                    label={t('labels.patient')}
                    subtitle={<div className="text-sm text-secondary">{t('labels.patientId')}: {formatPatientId(patient.patientId)}</div>}
                    details={[
                        { key: 'dob', label: t('labels.dob'), value: formatDate(patient.dob) },
                        { key: 'phone', label: t('labels.phone'), value: formatPhoneSafe(patient.phone) },
                        { key: 'email', label: t('labels.email'), value: patient.email },
                    ]}
                    showMoreLabel={t('labels.showDetails')}
                    showLessLabel={t('labels.hideDetails')}
                />


                {/* Date & Time Information */}
                <ApptDateInfo
                    startsAt={slotInfo.startsAt}
                    endsAt={slotInfo.endsAt}
                    label={t('labels.apptDate')}
                />

            </DetailPanelContent>
        </DetailPanelCard>
    );
}
//#endregion


//#region Consultation Details Card
function ConsultationDetailsCard() {
    const store = useConfirmCreateApptStore();
    const t = store.t;
    const parentStore = store.parentStore;
    const consultationDetailsStore = parentStore.consultationDetailsStore;

    return (
        <DetailPanelCard>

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
                        value={consultationDetailsStore.clinicalCategory.value?.name}
                    />
                    <ConsultationDetailItem
                        label={t('labels.apptType')}
                        value={consultationDetailsStore.apptType.value?.name}
                    />
                    <ConsultationDetailItem
                        label={t('labels.fee')}
                        value={formatAmtWithSymbol(Number(consultationDetailsStore.fee.value!))}
                    />
                </div>

                {/* Reason and Symptoms - full width since they can have longer text */}
                <ConsultationDetailItem
                    label={t('labels.reason')}
                    value={consultationDetailsStore.reason.value}
                />
                <ConsultationDetailItem
                    label={t('labels.symptoms')}
                    value={consultationDetailsStore.symptoms.value}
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