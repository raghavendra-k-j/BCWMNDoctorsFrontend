import { Gender } from "@/domain/common/models/gender";
import type { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import {
    DetailPanelCard,
    DetailPanelContent,
    DetailPanelHeader,
    DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { UnsavedChangesGuard } from "@/features/shared/components/unsaved";
import { staffMgmtNamespace } from '@/i18n/namespaces';
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { PasswordFormField } from "@/ui/components/password-field/password-form-field";
import { PhoneFormField } from "@/ui/components/phone-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";
import { StaffDigitalSignatureView, StaffProfilePictureView, StaffRegistrationCertificateView } from "./media-view";
import {
    StaffUpsertContext,
    useStaffUpsertStore,
    type StaffUpsertStore
} from "./store";


//region Main
export function StaffUpsertForm({ store }: { store: StaffUpsertStore }) {
    return (
        <StaffUpsertContext.Provider value={store}>
            <UnsavedChangesGuard hasUnsavedChanges={() => store.hasUnsavedChanges}>
                <form autoComplete="off" className={cn("flex flex-col gap-4 lg:gap-6 p-4 lg:p-6")}>
                    <BasicInformationView />
                    <Observer>
                        {() => store.isDoctorRoleSelected ? <ProfessionalInformationView /> : null}
                    </Observer>
                </form>
            </UnsavedChangesGuard>
        </StaffUpsertContext.Provider>
    );
}

//endregion



//region Basic Information
function BasicInformationView() {
    const store = useStaffUpsertStore();
    const policy = store.upsertPolicy;


    return (
        <DetailPanelCard>


            <DetailPanelHeader>
                <DetailPanelTitle>{store.t('staffUpsert.sections.basic', { ns: staffMgmtNamespace })}</DetailPanelTitle>
            </DetailPanelHeader>

            <DetailPanelContent className="p-4">

                <div className={cn("flex flex-col gap-6", store.isUpdate && "lg:flex-row")}>

                    {/* Profile Picture */}
                    {store.isUpdate && <StaffProfilePictureView />}

                    {/* Main Form */}
                    <div className="flex-1 min-w-0">
                        <div className="grid grid-cols-12 gap-6">
                            <TextFormField
                                id="input-first-name"
                                label={store.t('fields.firstname.label', { ns: staffMgmtNamespace })}
                                placeholder={store.t('fields.firstname.placeholder', { ns: staffMgmtNamespace })}
                                field={store.formStore.firstName}
                                required
                                className="col-span-4"
                                maxLength={policy.firstNameMaxLength}
                            />

                            <TextFormField
                                id="input-last-name"
                                label={store.t('fields.lastname.label', { ns: staffMgmtNamespace })}
                                placeholder={store.t('fields.lastname.placeholder', { ns: staffMgmtNamespace })}
                                field={store.formStore.lastName}
                                className="col-span-4"
                                maxLength={policy.lastNameMaxLength}
                            />

                            <TextFormField
                                id="input-username"
                                label={store.t('fields.username.label', { ns: staffMgmtNamespace })}
                                placeholder={store.t('fields.username.placeholder', { ns: staffMgmtNamespace })}
                                field={store.formStore.username}
                                required
                                className="col-span-4"
                                maxLength={policy.usernameMaxLength}
                                onKeyDown={(e) => {
                                    if (e.ctrlKey || e.metaKey || e.altKey) return;
                                    if (e.key.length === 1 && !/^[a-z0-9_]$/.test(e.key)) e.preventDefault();
                                }}
                            />

                            <SelectFormField
                                id="input-gender"
                                label={store.t('fields.gender.label', { ns: staffMgmtNamespace })}
                                placeholder={store.t('fields.gender.placeholder', { ns: staffMgmtNamespace })}
                                field={store.formStore.gender}
                                options={Gender.values}
                                optionValue={(g: Gender) => g.value}
                                optionLabel={(g: Gender) => g.label}
                                required
                                className="col-span-4"
                            />

                            <TextFormField
                                id="input-email"
                                label={store.t('fields.email.label', { ns: staffMgmtNamespace })}
                                placeholder={store.t('fields.email.placeholder', { ns: staffMgmtNamespace })}
                                field={store.formStore.email}
                                className="col-span-4"
                                required={true}
                            />

                            <PhoneFormField
                                id="input-phone"
                                label={store.t('fields.phone.label', { ns: staffMgmtNamespace })}
                                placeholder={store.t('fields.phone.placeholder', { ns: staffMgmtNamespace })}
                                field={store.formStore.phone}
                                className="col-span-4"
                            />

                            <SelectFormField
                                id="input-role"
                                label={store.t('fields.role.label', { ns: staffMgmtNamespace })}
                                required
                                className="col-span-4"
                                field={store.formStore.role}
                                placeholder={store.t('fields.role.placeholder', { ns: staffMgmtNamespace })}
                                options={store.roles}
                                optionValue={(r: StaffRoleBase) => r.roleId}
                                optionLabel={(r: StaffRoleBase) => r.name}
                                optionDisabled={(r: StaffRoleBase) => r.isSuperAdmin && !store.sessionStore.adminUser.sessionRole.isSuperAdmin}
                            />
                            {store.hasDisabledSuperAdminRole && (
                                <p className="col-span-4 text-xs text-tertiary">{store.t('fields.role.superAdminDisabledHint', { ns: staffMgmtNamespace })}</p>
                            )}

                            {!store.isUpdate && (
                                <PasswordFormField
                                    id="input-password"
                                    placeholder={store.t('fields.password.placeholder', { ns: staffMgmtNamespace })}
                                    className="col-span-4"
                                    required={true}
                                    label={store.t('fields.password.label', { ns: staffMgmtNamespace })}
                                    autoComplete="new-password"
                                    field={store.formStore.password}
                                />
                            )}
                        </div>
                    </div>

                </div>
            </DetailPanelContent>


        </DetailPanelCard>
    );
}






//endregion

//region Professional Information
function ProfessionalInformationView() {
    const store = useStaffUpsertStore();
    const policy = store.upsertPolicy;
    return (
        <DetailPanelCard>
            <DetailPanelHeader>
                <DetailPanelTitle>{store.t('staffUpsert.sections.professional', { ns: staffMgmtNamespace })}</DetailPanelTitle>
            </DetailPanelHeader>

            <DetailPanelContent className="px-6 py-6">
                <div className="grid grid-cols-12 gap-6">
                    <TextFormField
                        id="input-qualification"
                        label={store.t('fields.qualification.label', { ns: staffMgmtNamespace })}
                        placeholder={store.t('fields.qualification.placeholder', { ns: staffMgmtNamespace })}
                        field={store.formStore.doctorQualification}
                        className="col-span-4"
                        maxLength={policy.qualificationMaxLength}
                    />

                    <TextFormField
                        id="input-speciality"
                        label={store.t('fields.speciality.label', { ns: staffMgmtNamespace })}
                        placeholder={store.t('fields.speciality.placeholder', { ns: staffMgmtNamespace })}
                        field={store.formStore.doctorSpeciality}
                        className="col-span-4"
                        maxLength={policy.specialtyMaxLength}
                    />

                    <TextFormField
                        id="input-registration-number"
                        label={store.t('fields.registration.label', { ns: staffMgmtNamespace })}
                        placeholder={store.t('fields.registration.placeholder', { ns: staffMgmtNamespace })}
                        field={store.formStore.doctorRegistrationNo}
                        className="col-span-4"
                        maxLength={policy.registrationNumberMaxLength}
                    />

                    <DateFormField
                        id="input-career-start-date"
                        label={store.t('fields.careerstart.label', { ns: staffMgmtNamespace })}
                        placeholder={store.t('fields.careerstart.placeholder', { ns: staffMgmtNamespace })}
                        field={store.formStore.doctorCareerStartDate}
                        className="col-span-4"
                    />

                    <TextFormField
                        id="input-experience"
                        label={store.t('fields.experience.label', { ns: staffMgmtNamespace })}
                        placeholder={store.t('fields.experience.placeholder', { ns: staffMgmtNamespace })}
                        field={store.formStore.doctorYearsOfExperience}
                        disabled
                        className="col-span-4"
                    />

                    {/* Registration Certificate and Signature */}
                    {store.isUpdate && (
                        <>
                            <div className="col-span-12 lg:col-span-6">
                                <StaffRegistrationCertificateView />
                            </div>
                            <div className="col-span-12 lg:col-span-6">
                                <StaffDigitalSignatureView />
                            </div>
                        </>
                    )}
                </div>
            </DetailPanelContent>
        </DetailPanelCard>
    );
}