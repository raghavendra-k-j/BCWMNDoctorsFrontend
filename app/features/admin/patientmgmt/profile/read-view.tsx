import { formatDate } from "@/core/utils/date-fmt";
import { logger } from "@/core/utils/logger";
import { formatPhone } from "@/core/utils/phone-fmt";
import { calculateAge } from "@/domain/common/utils/calender-util";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { FormCard, FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { FormDataItem } from "@/features/shared/components/form/form-data-item";
import { canEditPatient } from "@/features/shared/permission/patientmgmt";
import { patientManagementNamespace } from "@/i18n/namespaces";
import { serverFileUrl } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar/avatar";
import { Button } from "@/ui/components/button/button";
import { useTranslation } from "react-i18next";
import { usePatientDetailsStore } from "../details/context";

export function PatientProfileReadView() {
    const store = usePatientDetailsStore();
    const patientDetails = store.patientDetails;
    return (
        <AdminScrollableContainer key={store.patientDetailsState.instanceId} className="p-6">
            <FormCard className="divide-y divide-default">
                <BasicInformationView />
                <AddressInformationView />
                <HusbandInformationView />
                <MedicalInformationView />
                <EmergencyContactView />
            </FormCard>
        </AdminScrollableContainer>
    );
}


function ProfilePictureView() {
    const store = usePatientDetailsStore();
    const patientDetails = store.patientDetails;
    logger.info(patientDetails);
    return (
        <Avatar
            id={patientDetails.patientId}
            name={patientDetails.name}
            imageUrl={patientDetails.profilePictureUrl ? serverFileUrl(patientDetails.profilePictureUrl) : null}
            className="size-48 rounded-lg border-2 border-default object-cover"
            textSizeClass="text-7xl"
        />
    );
}

function BasicInformationView() {
    const patientDetailsStore = usePatientDetailsStore();
    const patientDetails = patientDetailsStore.patientDetails;
    const { t } = useTranslation([patientManagementNamespace]);
    return (
        <FormCardSection>
            <FormSectionHeader className="justify-between pe-3">
                <FormSectionTitle>{t('upsert_section_basic_info', { ns: patientManagementNamespace })}</FormSectionTitle>
                {canEditPatient(patientDetailsStore.currentActor) && (
                    <Button variant="outline" size="sm" onClick={() => patientDetailsStore.enterEditMode()}>
                        Edit
                    </Button>
                )}
            </FormSectionHeader>
            <FormSectionContent className="p-4 lg:p-6">
                <div className="flex flex-col lg:flex-row gap-6">
                    <div className="flex justify-center lg:justify-start lg:shrink-0">
                        <ProfilePictureView />
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex flex-col gap-3 mb-6">
                            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                                <div className="flex flex-col">
                                    <h1 className="text-xl font-semibold text-default truncate">
                                        {patientDetails.name}
                                    </h1>
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
                            <FormDataItem label={t('field_hospital_number_label', { ns: patientManagementNamespace })} value={patientDetails.hospitalNo} className="lg:col-span-6 xl:col-span-4" />
                            <FormDataItem label={t('field_patient_id_label', { ns: patientManagementNamespace })} value={patientDetails.patientId} className="lg:col-span-6 xl:col-span-4" />
                            <FormDataItem label={t('field_patient_name_label', { ns: patientManagementNamespace })} value={patientDetails.name} className="lg:col-span-6 xl:col-span-4" />
                            <FormDataItem
                                label={t('field_dob_label', { ns: patientManagementNamespace })}
                                value={patientDetails.dob ? formatDate(patientDetails.dob) : '-'}
                                className="lg:col-span-6 xl:col-span-4"
                            />
                            <FormDataItem
                                label={t('field_age_label', { ns: patientManagementNamespace })}
                                value={patientDetails.dob ? `${calculateAge(patientDetails.dob)} years` : (patientDetails.age ? `${patientDetails.age} years` : '-')}
                                className="lg:col-span-6 xl:col-span-4"
                            />
                            <FormDataItem label={t('field_primary_phone_label', { ns: patientManagementNamespace })} value={patientDetails.phone && formatPhone(patientDetails.phone)} className="lg:col-span-6 xl:col-span-4" />
                            <FormDataItem label={t('field_whatsapp_label', { ns: patientManagementNamespace })} value={patientDetails.whatsappNo && formatPhone(patientDetails.whatsappNo)} className="lg:col-span-6 xl:col-span-4" />
                            <FormDataItem label={t('field_secondary_phone_label', { ns: patientManagementNamespace })} value={patientDetails.phoneSecondary && formatPhone(patientDetails.phoneSecondary)} className="lg:col-span-6 xl:col-span-4" />
                            <FormDataItem label={t('field_email_label', { ns: patientManagementNamespace })} value={patientDetails.email} className="lg:col-span-6 xl:col-span-4" />
                            <FormDataItem label={t('field_occupation_label', { ns: patientManagementNamespace })} value={patientDetails.occupation} className="lg:col-span-6 xl:col-span-4" />
                        </div>
                    </div>
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}

function AddressInformationView() {
    const store = usePatientDetailsStore();
    const patientDetails = store.patientDetails;
    const { t } = useTranslation([patientManagementNamespace]);
    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>{t('upsert_section_address', { ns: patientManagementNamespace })}</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
                <FormDataItem label={t('field_address_line1_label', { ns: patientManagementNamespace })} value={patientDetails.addressLine1} className="lg:col-span-12" />
                <FormDataItem label={t('field_address_line2_label', { ns: patientManagementNamespace })} value={patientDetails.addressLine2} className="lg:col-span-12" />
                <FormDataItem label={t('field_city_label', { ns: patientManagementNamespace })} value={patientDetails.city} className="lg:col-span-6 xl:col-span-3" />
                <FormDataItem label={t('field_state_label', { ns: patientManagementNamespace })} value={patientDetails.state} className="lg:col-span-6 xl:col-span-3" />
                <FormDataItem label={t('field_country_label', { ns: patientManagementNamespace })} value={patientDetails.country} className="lg:col-span-6 xl:col-span-3" />
                <FormDataItem label={t('field_pincode_label', { ns: patientManagementNamespace })} value={patientDetails.pincode} className="lg:col-span-6 xl:col-span-3" />
            </FormSectionContent>
        </FormCardSection>
    );
}

function HusbandInformationView() {
    const store = usePatientDetailsStore();
    const patientDetails = store.patientDetails;
    const { t } = useTranslation([patientManagementNamespace]);
    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>{t('upsert_section_husband_info', { ns: patientManagementNamespace })}</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
                <FormDataItem label={t('field_husband_name_label', { ns: patientManagementNamespace })} value={patientDetails.husbandName} className="lg:col-span-4" />
                <FormDataItem label={t('field_husband_occupation_label', { ns: patientManagementNamespace })} value={patientDetails.husbandOccupation} className="lg:col-span-4" />
                <FormDataItem label={t('field_husband_blood_group_label', { ns: patientManagementNamespace })} value={patientDetails.husbandBloodGroup?.label} className="lg:col-span-4" />
            </FormSectionContent>
        </FormCardSection>
    );
}

function MedicalInformationView() {
    const store = usePatientDetailsStore();
    const patientDetails = store.patientDetails;
    const { t } = useTranslation([patientManagementNamespace]);
    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>{t('upsert_section_medical_info', { ns: patientManagementNamespace })}</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 lg:p-6">
                <FormDataItem label={t('field_blood_group_label', { ns: patientManagementNamespace })} value={patientDetails.bloodGroup?.label} className="lg:col-span-4" />
                <FormDataItem label={t('field_menstrual_cycle_label', { ns: patientManagementNamespace })} value={patientDetails.menstrualCycle?.label} className="lg:col-span-4" />
                <FormDataItem label={t('field_risk_factors_label', { ns: patientManagementNamespace })} value={patientDetails.riskFactors} className="lg:col-span-4 xl:col-start-1" />
                {/* <FormDataItem label={t('field_plan_of_management_label', { ns: patientManagementNamespace })} value={patientDetails.planOfManagement} className="lg:col-span-4" /> */}
                <FormDataItem label={t('field_basic_comments_label', { ns: patientManagementNamespace })} value={patientDetails.basicComments} className="lg:col-span-4" />
                {/* <FormDataItem label={t('field_consultant_incharge_label', { ns: patientManagementNamespace })} value={patientDetails.consultantIncharge} className="lg:col-span-12" /> */}
            </FormSectionContent>
        </FormCardSection>
    );
}

function EmergencyContactView() {
    const store = usePatientDetailsStore();
    const patientDetails = store.patientDetails;
    const { t } = useTranslation([patientManagementNamespace]);
    return (
        <FormCardSection>
            <FormSectionHeader>
                <FormSectionTitle>{t('upsert_section_emergency_contact', { ns: patientManagementNamespace })}</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="p-4 lg:p-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <FormDataItem label={t('field_emergency_contact_name_label', { ns: patientManagementNamespace })} value={patientDetails.emergencyContactName} className="lg:col-span-4" />
                    <FormDataItem label={t('field_emergency_contact_relation_label', { ns: patientManagementNamespace })} value={patientDetails.emergencyContactRelationship} className="lg:col-span-4" />
                    <FormDataItem label={t('field_emergency_contact_phone_label', { ns: patientManagementNamespace })} value={patientDetails.emergencyContactPhone && formatPhone(patientDetails.emergencyContactPhone)} className="lg:col-span-4" />
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}
