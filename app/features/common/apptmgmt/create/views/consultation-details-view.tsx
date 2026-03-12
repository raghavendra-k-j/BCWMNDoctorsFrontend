import type { ApptType } from "@/domain/common/models/appt-type";
import type { ClinicalCategory } from "@/domain/common/models/clinical-category";
import type { ConsultationMode } from "@/domain/common/models/consulation-mode";
import { CreateApptFooter } from "@/features/common/apptmgmt/create/components/create-appt-footer";
import { RecordButton } from "@/features/transcribe";
import { showApplyTranscriptionError } from "@/features/transcribe/toast";
import { buildConsultationDetailsPrompt } from "@/features/common/apptmgmt/create/transcription-util";
import { PanelCard, PanelDescription, PanelHeader, PanelTitle } from "@/features/shared/components/card/panel-card";
import { baseNamespace } from "@/i18n/namespaces";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Button } from "@/ui/components/button";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { FlexTextareaFormField } from "@/ui/components/textarea-field/flex-textarea-form-field";
import { digitsOnlyFormatter } from "@/ui/input-formatters";
import { sentenceTextFormatter } from "@/ui/input-formatters/base-formatters";
import { Observer } from "mobx-react-lite";
import { useCreateApptStore } from "../store";
import { ConsulationDetailsContext, useConsultationDetailsStore } from "../stores/consultation-details-store";

export function ConsultationDetailsView() {
    const parentStore = useCreateApptStore();
    const store = parentStore.consultationDetailsStore;
    const t = store.t;
    return (<ConsulationDetailsContext.Provider value={store}>
        {/* Scrollable content area */}
        <div className="flex-1 overflow-y-auto h-full p-4 lg:p-6">
            <PanelCard className="p-6 space-y-6 shrink-0">

                {/* Header */}
                <PanelHeader>
                    <div className="flex items-center justify-between w-full">
                        <div>
                            <PanelTitle>{t('consultationDetails.sectionTitle')}</PanelTitle>
                            <PanelDescription>{t('consultationDetails.sectionDescription')}</PanelDescription>
                        </div>
                        {/* <RecordButton
                            prompt={() => buildConsultationDetailsPrompt({
                                clinicalCategories: store.clinicalCategories,
                                apptTypes: store.apptTypes,
                            })}
                            onError={(appError) => showApplyTranscriptionError(appError)}
                            onResult={(result) => store.applyConsultationDetailsTranscription(result)}
                        /> */}
                    </div>
                </PanelHeader>

                {/* Main Form */}
                <MainForm />

            </PanelCard>
        </div>

        {/* Next and Prev Buttons - Fixed at bottom */}
        <CreateApptFooter>
            <Button variant="outline" onClick={() => store.gotoSlotSelection()}>{t('actions.back', { ns: baseNamespace })}</Button>
            <Observer>
                {() => (
                    <Button
                        onClick={() => store.gotoReview()}
                        disabled={store.isVerifyingSlot}
                        loading={store.isVerifyingSlot}
                    >
                        {t('actions.next', { ns: baseNamespace })}
                    </Button>
                )}
            </Observer>
        </CreateApptFooter>

        {/* Fallback Fee Confirmation Dialog */}
        {store.showConsultationFeeInfoModal && <FallbackFeeConfirmDialog />}

    </ConsulationDetailsContext.Provider>);
}


function MainForm() {
    const store = useConsultationDetailsStore();
    const t = store.t;
    return (<div className="space-y-6">

        {/* Clinical Category, Appt Type and Fee */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

            {store.showConsultationModeField && (
                <SelectFormField<ConsultationMode>
                    label={t("labels.consultationMode")}
                    placeholder={t("fields.consultationMode.placeholder")}
                    field={store.consultationMode}
                    options={store.consultationModes}
                    optionValue={(o) => o.value}
                    optionLabel={(o) => o.label}
                    required
                />
            )}

            {/* Clinical Category */}
            <SelectFormField<ClinicalCategory>
                label={t('labels.clinicalCategory')}
                placeholder={t('fields.clinicalCategory.placeholder')}
                field={store.clinicalCategory}
                options={store.clinicalCategories}
                optionValue={(option) => option.clinicalCategoryId}
                optionLabel={(option) => option.name}
                required
            />

            {/* Appointment Type */}
            <SelectFormField<ApptType>
                label={t('labels.apptType')}
                placeholder={t('fields.apptType.placeholder')}
                field={store.apptType}
                options={store.apptTypes}
                optionValue={(option) => option.apptTypeId}
                optionLabel={(option) => option.name}
                onValueChange={(apptType) => store.onApptTypeChange(apptType)}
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

        {/* Reason */}
        <FlexTextareaFormField
            label={t('labels.reason')}
            placeholder={t('fields.reason.placeholder')}
            id="appointment-reason-input"
            field={store.reason}
            required
            minRows={2}
            maxRows={5}
            inputFormatters={[
                sentenceTextFormatter(),
            ]}
        />

        {/* Symptoms */}
        <FlexTextareaFormField
            label={t('labels.symptoms')}
            placeholder={t('fields.symptoms.placeholder')}
            id="appointment-symptoms-input"
            field={store.symptoms}
            minRows={1}
            maxRows={5}
            inputFormatters={[
                sentenceTextFormatter(),
            ]}
        />
    </div>);
}


function FeeInputField() {
    const store = useConsultationDetailsStore();
    const t = store.t;
    return (<Observer>
        {() => {
            const feeInfo = store.feeInfo;
            let tooltip: string | undefined;
            if (feeInfo && store.allowFeeEditing) {
                tooltip = t('consultationDetails.fee.tooltip', {
                    amount: feeInfo.feeAmount,
                    min: feeInfo.minAmount,
                    max: feeInfo.maxAmount,
                });
            }
            return (
                <TextFormField
                    id="appointment-fee-input"
                    label={t('labels.fee')}
                    placeholder={t('fields.fee.placeholder')}
                    field={store.fee}
                    disabled={!store.feeInfo || !store.allowFeeEditing}
                    tooltip={tooltip}
                    inputFormatters={[
                        digitsOnlyFormatter(),
                    ]}
                />
            );
        }}
    </Observer>);
}

function FallbackFeeConfirmDialog() {
    const store = useConsultationDetailsStore();
    const t = store.t;
    return (<Observer>
        {() => (
            <ConfirmationDialog
                open={store.fallbackFeeModalOpen}
                title={t('consultationDetails.fallbackFeeModal.title')}
                description={t('consultationDetails.fallbackFeeModal.description', {
                    amount: store.fallbackFee.feeAmount,
                    min: store.fallbackFee.minAmount,
                    max: store.fallbackFee.maxAmount,
                })}
                confirmLabel={t('consultationDetails.fallbackFeeModal.actionUseDefault')}
                cancelLabel={t('consultationDetails.fallbackFeeModal.actionChangeDoctor')}
                onConfirm={() => store.applyFallbackFee()}
                onCancel={() => store.changeDoctorFromFallbackModal()}
            />
        )}
    </Observer>);
}
