import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { logger } from "@/core/utils/logger";
import { formatPhone } from "@/core/utils/phone-fmt";
import { calculateAge } from "@/domain/common/utils/calender-util";
import { AdminContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { FormCard, FormCardSection, FormSectionContent, FormSectionHeader, FormSectionTitle } from "@/features/shared/components/card/form-card";
import { FormDataItem } from "@/features/shared/components/form/form-data-item";
import { patientManagementNamespace } from "@/i18n/namespaces";
import { serverFileUrl } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar/avatar";
import { Button } from "@/ui/components/button/button";
import { useTranslation } from "react-i18next";
import { usePatientDetailsStore } from "./context";

export function PatientProfileReadView() {
    const store = usePatientDetailsStore();
    const patientDetails = store.patientDetails;
    return (
        <AdminContainer scrollable key={store.initDataState.instanceId} className="p-6">
            <FormCard className="divide-y divide-default">
                <BasicInformationView />
                <AddressInformationView />
                <HusbandInformationView />
                <MedicalInformationView />
                <EmergencyContactView />
            </FormCard>
        </AdminContainer>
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
                {patientDetailsStore.canEdit && (
                    <Button variant="outline" size="sm" onClick={() => patientDetailsStore.enterEditMode()}>
                        Edit
                    </Button>
                )}
            </FormSectionHeader>
            <FormSectionContent className="p-4 lg:p-6 @container">
                <div className="grid grid-cols-1 gap-6 @2xl:grid-cols-12">

                    {/* ================= LEFT : PROFILE IMAGE ================= */}

                    <div className="
                            flex justify-center
                            @2xl:col-span-4
                            @4xl:col-span-3
                        ">
                        <ProfilePictureView />
                    </div>


                    {/* ================= RIGHT : BASIC INFO ================= */}
                    <div className="
                        min-w-0
                        @2xl:col-span-8
                        @4xl:col-span-9
                        @container/bic">
                        <div className="grid grid-cols-1 gap-4 @2xl:gap-6 @3xs/bic:grid-cols-12">

                            {/* Branch */}
                            <FormDataItem
                                label="Branch"
                                value={(patientDetails as any).branchName || (patientDetails as any).branch}
                                className="@3xs/bic:col-span-6 @3xl/bic:col-span-3"
                            />

                            {/* Hospital No */}
                            <FormDataItem
                                label={t('field_hospital_number_label', { ns: patientManagementNamespace })}
                                value={patientDetails.hospitalNo}
                                className="@3xs/bic:col-span-6 @3xl/bic:col-span-3"
                            />

                            {/* Registration Date */}
                            <FormDataItem
                                label="Registration Date"
                                value={patientDetails.regDate ? formatDate(new Date(patientDetails.regDate)) : '-'}
                                className="@3xs/bic:col-span-6 @3xl/bic:col-span-3"
                            />

                            {/* Registration Time */}
                            <FormDataItem
                                label="Registration Time"
                                value={
                                    patientDetails.regTime
                                        ? (() => {
                                            const [hours, minutes] = patientDetails.regTime.split(':').map(Number);
                                            const timeDate = new Date(1970, 0, 1, hours, minutes);
                                            return formatTime(timeDate);
                                        })()
                                        : '-'
                                }
                                className="@3xs/bic:col-span-6 @3xl/bic:col-span-3"
                            />

                            {/* Registration Mode */}
                            <FormDataItem
                                label="Registration Mode"
                                value={patientDetails.regMode}
                                className="@3xs/bic:col-span-6 @3xl/bic:col-span-3"
                            />

                            {/* Account Created By */}
                            <FormDataItem
                                label={t('field_account_created_by_label', { ns: patientManagementNamespace })}
                                value={patientDetails.accountCreatedBy}
                                className="@3xs/bic:col-span-6 @3xl/bic:col-span-3"
                            />


                        </div>
                    </div>
                </div>

                {/* ================= GRID 2: Phone fields and remaining info ================= */}
                <div className="mt-4 @container/bic2">
                    <div className="grid grid-cols-1 gap-3 @3xs/bic2:gap-4 @3xs/bic2:grid-cols-12">
                        {/* Name */}
                        <FormDataItem
                            label={t('field_patient_name_label', { ns: patientManagementNamespace })}
                            value={`${patientDetails.salutation ? patientDetails.salutation + '. ' : ''}${patientDetails.name}`}
                            className="@3xs/bic2:col-span-6 @2xl/bic2:col-span-3"
                        />
                        <FormDataItem
                            label={t('field_patient_id_label', { ns: patientManagementNamespace })}
                            value={patientDetails.patientId}
                            className="@3xs/bic2:col-span-6 @2xl/bic2:col-span-3"
                        />
                        {/* DOB */}
                        <FormDataItem
                            label={t('field_dob_label', { ns: patientManagementNamespace })}
                            value={patientDetails.dob ? formatDate(patientDetails.dob) : '-'}
                            className="@3xs/bic2:col-span-6 @2xl/bic2:col-span-3"
                        />

                        {/* Age */}
                        <FormDataItem
                            label={t('field_age_label', { ns: patientManagementNamespace })}
                            value={(() => {
                                if (patientDetails.dob) {
                                    const { years, months } = (() => {
                                        const dob = patientDetails.dob;
                                        const now = new Date();
                                        let years = now.getFullYear() - dob.getFullYear();
                                        let months = now.getMonth() - dob.getMonth();
                                        if (months < 0) { years -= 1; months += 12; }
                                        return { years, months };
                                    })();
                                    const parts = [];
                                    if (years > 0) parts.push(`${years} year${years !== 1 ? 's' : ''}`);
                                    if (months > 0) parts.push(`${months} month${months !== 1 ? 's' : ''}`);
                                    return parts.length ? parts.join(' ') : '< 1 month';
                                }
                                if (patientDetails.ageInYears != null) {
                                    const y = patientDetails.ageInYears;
                                    const m = patientDetails.ageInMonths ?? 0;
                                    const parts = [];
                                    if (y > 0) parts.push(`${y} year${y !== 1 ? 's' : ''}`);
                                    if (m > 0) parts.push(`${m} month${m !== 1 ? 's' : ''}`);
                                    return parts.length ? parts.join(' ') : '< 1 month';
                                }
                                return '-';
                            })()}
                            className="@3xs/bic2:col-span-6 @2xl/bic2:col-span-3"
                        />


                        {/* Primary Phone */}
                        <FormDataItem
                            label={t('field_primary_phone_label', { ns: patientManagementNamespace })}
                            value={patientDetails.phone && formatPhone(patientDetails.phone)}
                            className="@3xs/bic2:col-span-6 @2xl/bic2:col-span-3"
                        />

                        {/* WhatsApp */}
                        <FormDataItem
                            label={t('field_whatsapp_label', { ns: patientManagementNamespace })}
                            value={patientDetails.whatsappNo && formatPhone(patientDetails.whatsappNo)}
                            className="@3xs/bic2:col-span-6 @2xl/bic2:col-span-3"
                        />

                        {/* Secondary Phone */}
                        <FormDataItem
                            label={t('field_secondary_phone_label', { ns: patientManagementNamespace })}
                            value={patientDetails.phoneSecondary && formatPhone(patientDetails.phoneSecondary)}
                            className="@3xs/bic2:col-span-6 @2xl/bic2:col-span-3"
                        />

                        <FormDataItem
                            label={t('field_blood_group_label', { ns: patientManagementNamespace })}
                            value={patientDetails.bloodGroup ? `${patientDetails.bloodGroup.label}${patientDetails.bloodRhFactor?.label ?? ''}` : '-'}
                            className="@3xs/bic2:col-span-6 @2xl/bic2:col-span-3"
                        />

                        {/* Email */}
                        <FormDataItem
                            label={t('field_email_label', { ns: patientManagementNamespace })}
                            value={patientDetails.email}
                            className="@3xs/bic2:col-span-6 @2xl/bic2:col-span-3"
                        />

                        {/* Occupation */}
                        <FormDataItem
                            label={t('field_occupation_label', { ns: patientManagementNamespace })}
                            value={patientDetails.occupation}
                            className="@3xs/bic2:col-span-6 @2xl/bic2:col-span-3"
                        />

                        {/* Marital Status */}
                        <FormDataItem
                            label="Marital Status"
                            value={patientDetails.maritalStatus}
                            className="@3xs/bic2:col-span-6 @2xl/bic2:col-span-3"
                        />


                        {/* Menstrual Cycle */}
                        <FormDataItem
                            label={t('field_menstrual_cycle_label', { ns: patientManagementNamespace })}
                            value={patientDetails.menstrualCycle?.label}
                            className="@3xs/bic2:col-span-6 @2xl/bic2:col-span-3"
                        />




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

            <FormSectionContent className="@container/addr">
                <div
                    className="p-4 grid grid-cols-1 gap-4 @2xs/addr:grid-cols-12 @2xs/addr:gap-6 @2xl/addr:p-6">
                    {/* Address Line 1 */}
                    <FormDataItem
                        label={t('field_address_line1_label', { ns: patientManagementNamespace })}
                        value={patientDetails.addressLine1}
                        className="@2xs/addr:col-span-12 @4xl/addr:col-span-12"
                    />

                    {/* Address Line 2 */}
                    {/* <FormDataItem
                        label={t('field_address_line2_label', { ns: patientManagementNamespace })}
                        value={patientDetails.addressLine2}
                        className="@2xs/addr:col-span-12 @4xl/addr:col-span-6"
                    /> */}

                    {/* City */}
                    <FormDataItem
                        label={t('field_city_label', { ns: patientManagementNamespace })}
                        value={patientDetails.city}
                        className="@2xs/addr:col-span-6 @2xl/addr:col-span-3"
                    />

                    {/* State */}
                    <FormDataItem
                        label={t('field_state_label', { ns: patientManagementNamespace })}
                        value={patientDetails.state}
                        className="@2xs/addr:col-span-6 @2xl/addr:col-span-3"
                    />

                    {/* Country */}
                    <FormDataItem
                        label={t('field_country_label', { ns: patientManagementNamespace })}
                        value={patientDetails.country}
                        className="@2xs/addr:col-span-6 @2xl/addr:col-span-3"
                    />

                    {/* Pincode */}
                    <FormDataItem
                        label={t('field_pincode_label', { ns: patientManagementNamespace })}
                        value={patientDetails.pincode}
                        className="@2xs/addr:col-span-6 @2xl/addr:col-span-3"
                    />
                </div>
            </FormSectionContent>


        </FormCardSection >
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
            <FormSectionContent className="@container/husb">
                <div className="p-4 grid grid-cols-1 gap-4 @xl/husb:grid-cols-12 @xl/husb:gap-6 @2xl/husb:p-6">
                    <FormDataItem label={t('field_husband_name_label', { ns: patientManagementNamespace })} value={patientDetails.husbandName} className="@xl/husb:col-span-6 @3xl/husb:col-span-4" />
                    <FormDataItem label={t('field_husband_occupation_label', { ns: patientManagementNamespace })} value={patientDetails.husbandOccupation} className="@xl/husb:col-span-6 @3xl/husb:col-span-4" />
                    <FormDataItem label={t('field_husband_blood_group_label', { ns: patientManagementNamespace })} value={patientDetails.husbandBloodGroup ? `${patientDetails.husbandBloodGroup.label}${patientDetails.husbandBloodRhFactor?.label ?? ''}` : '-'} className="@xl/husb:col-span-6 @3xl/husb:col-span-4" />
                </div>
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
                <FormSectionTitle>{t('basic_comments_title', { ns: patientManagementNamespace })}</FormSectionTitle>
            </FormSectionHeader>
            <FormSectionContent className="p-4 lg:p-6 @container">
                <div className="grid grid-cols-1 gap-4 @2xl:gap-6 @2xl:grid-cols-12">
                    <FormDataItem label={t('field_basic_comments_label', { ns: patientManagementNamespace })} value={patientDetails.basicComments} className="@2xl:col-span-12" />
                </div>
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
            <FormSectionContent className="@container/emerg">
                <div className="p-4 grid grid-cols-1 gap-4 @xl/emerg:grid-cols-12 @xl/emerg:gap-6 @2xl/husb:p-6 ">
                    <FormDataItem label={t('field_emergency_contact_name_label', { ns: patientManagementNamespace })} value={patientDetails.emergencyContactName} className="@xl/emerg:col-span-6 @2xl/emerg:col-span-4" />
                    <FormDataItem label={t('field_emergency_contact_relation_label', { ns: patientManagementNamespace })} value={patientDetails.emergencyContactRelationship} className="@xl/emerg:col-span-6 @2xl/emerg:col-span-4" />
                    <FormDataItem label={t('field_emergency_contact_phone_label', { ns: patientManagementNamespace })} value={patientDetails.emergencyContactPhone && formatPhone(patientDetails.emergencyContactPhone)} className="@xl/emerg:col-span-6 @2xl/emerg:col-span-4" />
                </div>
            </FormSectionContent>
        </FormCardSection>
    );
}
