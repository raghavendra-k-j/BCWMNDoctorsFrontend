import { Gender } from "@/domain/common/models/gender";
import type { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import {
  DetailPanelCard,
  DetailPanelContent,
  DetailPanelHeader,
  DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { UnsavedChangesGuard } from "@/features/shared/components/unsaved";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { PhoneFormField } from "@/ui/components/phone-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";
import { StaffProfilePictureView, StaffRegistrationCertificateView, StaffDigitalSignatureView } from "./media-view";
import { StaffProfilePictureView, StaffRegistrationCertificateView, StaffDigitalSignatureView } from "./media-view";
import {
  StaffUpsertContext,
  useStaffUpsertStore,
  type StaffUpsertStore
} from "./store";
import { staffManagementNamespace } from '@/i18n/namespaces';

import { staffManagementNamespace } from '@/i18n/namespaces';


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


  return (
    <DetailPanelCard>


      <DetailPanelHeader>
        <DetailPanelTitle>{store.t('basic_info_heading', { ns: staffManagementNamespace })}</DetailPanelTitle>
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
                label={store.t('first_name_label', { ns: staffManagementNamespace })}
                placeholder={store.t('first_name_ph', { ns: staffManagementNamespace })}
                field={store.formStore.firstName}
                required
                className="col-span-4"
              />              <TextFormField
                id="input-last-name"
                label={store.t('last_name_label', { ns: staffManagementNamespace })}
                placeholder={store.t('last_name_ph', { ns: staffManagementNamespace })}
                field={store.formStore.lastName}
                className="col-span-4"
              />

              <TextFormField
                id="input-username"
                label={store.t('username_label', { ns: staffManagementNamespace })}
                placeholder={store.t('username_ph', { ns: staffManagementNamespace })}
                field={store.formStore.username}
                required
                className="col-span-4"
              />

              <SelectFormField
                id="input-gender"
                label={store.t('gender_label', { ns: staffManagementNamespace })}
                placeholder={store.t('gender_ph', { ns: staffManagementNamespace })}
                field={store.formStore.gender}
                options={Gender.values}
                optionValue={(g: Gender) => g.value}
                optionLabel={(g: Gender) => g.label}
                required
                className="col-span-4"
              />

              <TextFormField
                id="input-email"
                label={store.t('email_label', { ns: staffManagementNamespace })}
                placeholder={store.t('email_ph', { ns: staffManagementNamespace })}
                field={store.formStore.email}
                className="col-span-4"
                required={true}
              />

              <PhoneFormField
                id="input-phone"
                label={store.t('phone_label', { ns: staffManagementNamespace })}
                placeholder={store.t('phone_ph', { ns: staffManagementNamespace })}
                field={store.formStore.phone}
                className="col-span-4"
              />

              <SelectFormField
                id="input-role"
                label={store.t('role_label', { ns: staffManagementNamespace })}
                required
                className="col-span-4"
                field={store.formStore.role}
                placeholder={store.t('role_ph', { ns: staffManagementNamespace })}
                options={store.roles}
                optionValue={(r: StaffRoleBase) => r.roleId}
                optionLabel={(r: StaffRoleBase) => r.name}
              />

              {!store.isUpdate && (
                <TextFormField
                  id="input-password"
                  placeholder={store.t('password_ph', { ns: staffManagementNamespace })}
                  className="col-span-4"
                  required={true}
                  label={store.t('password_label', { ns: staffManagementNamespace })}
                  autoComplete="new-password"
                  field={store.formStore.password}
                  type="password"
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
  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <DetailPanelTitle>{store.t('professional_info_heading', { ns: staffManagementNamespace })}</DetailPanelTitle>
      </DetailPanelHeader>

      <DetailPanelContent className="px-6 py-6">
        <div className="grid grid-cols-12 gap-6">
          <TextFormField
            id="input-qualification"
            label={store.t('qualification_label', { ns: staffManagementNamespace })}
            placeholder={store.t('qualification_ph', { ns: staffManagementNamespace })}
            field={store.formStore.doctorQualification}
            className="col-span-4"
          />

          <TextFormField
            id="input-speciality"
            label={store.t('speciality_label', { ns: staffManagementNamespace })}
            placeholder={store.t('speciality_ph', { ns: staffManagementNamespace })}
            field={store.formStore.doctorSpeciality}
            className="col-span-4"
          />

          <TextFormField
            id="input-registration-number"
            label={store.t('reg_no_label', { ns: staffManagementNamespace })}
            placeholder={store.t('reg_no_ph', { ns: staffManagementNamespace })}
            field={store.formStore.doctorRegistrationNo}
            className="col-span-4"
          />

          <DateFormField
            id="input-career-start-date"
            label={store.t('career_start_label', { ns: staffManagementNamespace })}
            placeholder={store.t('career_start_ph', { ns: staffManagementNamespace })}
            field={store.formStore.doctorCareerStartDate}
            className="col-span-4"
          />

          <TextFormField
            id="input-experience"
            label={store.t('experience_label', { ns: staffManagementNamespace })}
            placeholder={store.t('experience_ph', { ns: staffManagementNamespace })}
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