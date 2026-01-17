import type { ApptType } from "@/domain/common/models/appt-type";
import type { ClinicalCategory } from "@/domain/common/models/clinical-category";
import { ConsultationMode } from "@/domain/common/models/consulation-mode";
import {
  AdminFixedContainer,
  AdminScrollableContainer,
} from "@/features/shared/components/admin-containers/admin-scrollable-container";
import {
  FormCard,
  FormCardSection,
  FormSectionContent,
  FormSectionHeader,
  FormSectionTitle,
} from "@/features/shared/components/card/form-card";
import { baseNamespace } from "@/i18n/namespaces";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Button } from "@/ui/components/button";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { FlexTextareaFormField } from "@/ui/components/textarea-field/flex-textarea-form-field";
import { digitsOnlyFormatter } from "@/ui/input-formatters";
import { sentenceTextFormatter } from "@/ui/input-formatters/base-formatters";
import { Observer } from "mobx-react-lite";
import { CreateApptFooter } from "../components/create-appt-components";
import { useCreateApptStore } from "../store";
import {
  ConsulationDetailsContext,
  useConsultationDetailsStore,
} from "./store";

export function ConsultationDetailsView() {
  const parentStore = useCreateApptStore();
  const store = parentStore.consultationDetailsStore;
  const t = store.t;

  return (
    <ConsulationDetailsContext.Provider value={store}>
      <AdminFixedContainer>
        <AdminScrollableContainer className="p-6">
          <FormCard className="divide-y divide-default">
            <FormCardSection>
              <FormSectionHeader>
                <FormSectionTitle>
                  {t("consultationDetails.sectionTitle")}
                </FormSectionTitle>
              </FormSectionHeader>

              <FormSectionContent className="p-6">
                <MainForm />
              </FormSectionContent>
            </FormCardSection>
          </FormCard>
        </AdminScrollableContainer>

        <CreateApptFooter>
          <Button
            variant="outline"
            onClick={() => store.gotoSlotSelection()}
          >
            {t("actions.back", { ns: baseNamespace })}
          </Button>
          <Button onClick={() => store.gotoReview()}>
            {t("actions.next", { ns: baseNamespace })}
          </Button>
        </CreateApptFooter>
      </AdminFixedContainer>

      <FallbackFeeConfirmDialog />
    </ConsulationDetailsContext.Provider>
  );
}

function MainForm() {
  const store = useConsultationDetailsStore();
  const t = store.t;

  return (
    <div className="space-y-6">

      {/* Top Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <SelectFormField<ConsultationMode>
          label={t("labels.consultationMode")}
          placeholder={t("fields.consultationMode.placeholder")}
          field={store.consultationMode}
          options={store.consultationModes}
          optionValue={(o) => o.value}
          optionLabel={(o) => o.label}
          required
        />
        <SelectFormField<ClinicalCategory>
          label={t("labels.clinicalCategory")}
          placeholder={t("fields.clinicalCategory.placeholder")}
          field={store.clinicalCategory}
          options={store.clinicalCategories}
          optionValue={(o) => o.clinicalCategoryId}
          optionLabel={(o) => o.name}
          required
        />

        <SelectFormField<ApptType>
          label={t("labels.apptType")}
          placeholder={t("fields.apptType.placeholder")}
          field={store.apptType}
          options={store.apptTypes}
          optionValue={(o) => o.apptTypeId}
          optionLabel={(o) => o.name}
          onValueChange={(v) => store.onApptTypeChange(v)}
          required
        />


        <FeeInputField />

        <SelectFormField<boolean>
          label={t("labels.hasMedicalReports")}
          placeholder={t("fields.hasMedicalReports.placeholder")}
          field={store.hasMedicalReports}
          options={[true, false]}
          optionValue={(o) => o ? "YES" : "NO"}
          optionLabel={(o) => o ? t("common.yes", { ns: baseNamespace }) : t("common.no", { ns: baseNamespace })}
          required
        />
      </div>

      <FlexTextareaFormField
        label={t("labels.reason")}
        placeholder={t("fields.reason.placeholder")}
        field={store.reason}
        required
        minRows={2}
        maxRows={5}
        inputFormatters={[sentenceTextFormatter()]}
      />

      <FlexTextareaFormField
        label={t("labels.symptoms")}
        placeholder={t("fields.symptoms.placeholder")}
        field={store.symptoms}
        minRows={1}
        maxRows={5}
        inputFormatters={[sentenceTextFormatter()]}
      />
    </div>
  );
}

function FeeInputField() {
  const store = useConsultationDetailsStore();
  const t = store.t;

  return (
    <Observer>
      {() => {
        const feeInfo = store.feeInfo;
        const tooltip = feeInfo
          ? t("consultationDetails.fee.tooltip", {
            amount: feeInfo.feeAmount,
            min: feeInfo.minAmount,
            max: feeInfo.maxAmount,
          })
          : undefined;

        return (
          <TextFormField
            label={t("labels.fee")}
            placeholder={t("fields.fee.placeholder")}
            field={store.fee}
            disabled={!feeInfo}
            tooltip={tooltip}
            inputFormatters={[digitsOnlyFormatter()]}
          />
        );
      }}
    </Observer>
  );
}

function FallbackFeeConfirmDialog() {
  const store = useConsultationDetailsStore();
  const t = store.t;

  return (
    <Observer>
      {() => (
        <ConfirmationDialog
          open={store.fallbackFeeModalOpen}
          title={t("consultationDetails.fallbackFeeModal.title")}
          description={t(
            "consultationDetails.fallbackFeeModal.description",
            {
              amount: store.fallbackFee.feeAmount,
              min: store.fallbackFee.minAmount,
              max: store.fallbackFee.maxAmount,
            }
          )}
          confirmLabel={t(
            "consultationDetails.fallbackFeeModal.actionUseDefault"
          )}
          cancelLabel={t(
            "consultationDetails.fallbackFeeModal.actionChangeDoctor"
          )}
          onConfirm={() => store.applyFallbackFee()}
          onCancel={() => store.changeDoctorFromFallbackModal()}
        />
      )}
    </Observer>
  );
}
