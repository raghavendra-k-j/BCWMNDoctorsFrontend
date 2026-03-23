// obstetric-summary-section.tsx
import { SaveButton } from "@/features/shared/components/button/save-button";
import {
  DetailPanelCard,
  DetailPanelContent,
  DetailPanelHeader,
  DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { Button } from "@/ui/components/button";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import {
  digitsOnlyFormatter,
  lengthLimitingFormatter
} from "@/ui/input-formatters";
import { Observer } from "mobx-react-lite";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { useObstetricHistoryStore } from "../context";
import { ConfirmationDialog } from "@/ui/components/alert-dialog";
import { RecordButton, type TranscribeResult } from "@/features/transcribe";
import { useOptPatientDetailsStore } from "../../profile-view/context";
import { logger } from "@sentry/react";
import { useSessionStore } from "@/features/session/context";
import { canViewObstetricHistory, canCreateObstetricHistory, canEditObstetricHistory } from "@/features/shared/permissions";
import { ComponentForbidden } from "../../shared/components/component-forbidden";

export function generateObstetricSummaryPrompt(): string {
  return `You are a medical transcription assistant. Extract structured obstetric summary data from the doctor's dictation.

Return ONLY a valid JSON object with the following fields (ONLY if mentioned in the dictation):
- gravida: string (total number of pregnancies, e.g., "3")
- para: string (number of deliveries after 20 weeks, e.g., "2")
- ectopic: string (number of ectopic pregnancies, e.g., "0")
- miscarriages: string (number of miscarriages, e.g., "1")
- abortions: string (number of abortions, e.g., "0")
- livingChildren: string (number of living children, e.g., "2")

Example: "Patient is gravida 3 para 2, had one miscarriage, no ectopic pregnancies, no abortions, two living children"
Response: {"gravida": "3", "para": "2", "ectopic": "0", "miscarriages": "1", "abortions": "0", "livingChildren": "2"}

IMPORTANT: Return ONLY the JSON object.`;
}

export function ObstetricSummarySection({ readonly = false }: { readonly?: boolean }) {
  const { t } = useTranslation([obstetricHistoryNamespace]);
  const store = useObstetricHistoryStore();
  const summaryStore = store.obsSummaryStore;
  const [showCancelWarning, setShowCancelWarning] = useState(false);
  const patientDetailsStore = useOptPatientDetailsStore();
  const sessionStore = useSessionStore();
  const currentUser = sessionStore.currentUser;

  // Compute Permissions
  const canView = currentUser.isPatient ? true : canViewObstetricHistory(sessionStore.adminUser.sessionRole);
  const canCreate = currentUser.isPatient ? false : canCreateObstetricHistory(sessionStore.adminUser.sessionRole);
  const canEdit = currentUser.isPatient ? false : canEditObstetricHistory(sessionStore.adminUser.sessionRole);

  // Check Permission - Return forbidden if user cannot view
  if (!canView) {
    return <ComponentForbidden />;
  }

  // Helper to compute form disabled state (must be called inside Observer for reactivity)
  const getIsFormDisabled = () => (
    (summaryStore.hasSummaryData && !summaryStore.isEditingSummary) || // View mode with existing data
    (!summaryStore.hasSummaryData && !canCreate) || // Creating new data without create permission
    (summaryStore.hasSummaryData && summaryStore.isEditingSummary && !canEdit) || // Editing without edit permission
    summaryStore.submitState.isLoading
  );

  const handleSaveSummary = async () => {
    const ok = await summaryStore.submitSummary();
    if (ok !== false) {
      summaryStore.isEditingSummary = false;
      patientDetailsStore?.loadPatientDetails();
    }
  };

  const handleCancelEdit = () => {
    if (summaryStore.hasUnsavedChanges) {
      setShowCancelWarning(true);
    } else {
      summaryStore.revertToInitialValues();
      summaryStore.isEditingSummary = false;
    }
  };

  const handleDiscardChanges = () => {
    setShowCancelWarning(false);
    summaryStore.revertToInitialValues();
    summaryStore.isEditingSummary = false;
  };

  const handleStayEditing = () => {
    setShowCancelWarning(false);
  };

  const handleSaveChanges = async () => {
    if (!summaryStore.validateSummaryFields()) return;
    const ok = await summaryStore.submitSummary();
    if (ok !== false) {
      summaryStore.isEditingSummary = false;
    }
  };

  const handleTranscriptionResult = (result: TranscribeResult) => {
    const text = result.data._text?.trim();
    if (!text) return;

    try {
      let jsonStr = text;
      const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch) {
        jsonStr = jsonMatch[1].trim();
      }

      const data = JSON.parse(jsonStr);
      logger.info("Obstetric Summary Transcription Data:", data);

      // Set gravida
      if (data.gravida && summaryStore.gravida) {
        summaryStore.gravida.set(data.gravida);
      }

      // Set para
      if (data.para && summaryStore.para) {
        summaryStore.para.set(data.para);
      }

      // Set ectopic
      if (data.ectopic !== undefined && summaryStore.totalEctopic) {
        summaryStore.totalEctopic.set(data.ectopic);
      }

      // Set miscarriages
      if (data.miscarriages !== undefined && summaryStore.totalMiscarriages) {
        summaryStore.totalMiscarriages.set(data.miscarriages);
      }

      // Set abortions
      if (data.abortions !== undefined && summaryStore.totalAbortions) {
        summaryStore.totalAbortions.set(data.abortions);
      }

      // Set living children
      if (data.livingChildren !== undefined && summaryStore.totalLivingChildren) {
        summaryStore.totalLivingChildren.set(data.livingChildren);
      }
    } catch (e) {
      logger.error('Failed to parse obstetric summary transcription:', e);
    }
  };

  return (
    <>
      <DetailPanelCard>
        <DetailPanelHeader>
          <div className="flex justify-between items-center">
            <DetailPanelTitle>{t("sections.summary.title")}</DetailPanelTitle>
            <div className="flex items-center gap-2">
              <Observer>
                {() => {
                  // Hide Record button if form is disabled (no permission to edit/create or readonly mode)
                  if (getIsFormDisabled()) return null;

                  return (
                    <RecordButton
                      prompt={generateObstetricSummaryPrompt()}
                      onResult={handleTranscriptionResult}
                    />
                  );
                }}
              </Observer>
              <Observer>
                {() => {
                  if (readonly) return null;

                  // Show Edit button only if has edit permission
                  if (summaryStore.hasSummaryData && !summaryStore.isEditingSummary) {
                    if (!canEdit) return null; // No edit permission
                    return (
                      <Button
                        variant="outline"
                        type="button"
                        onClick={() => (summaryStore.isEditingSummary = true)}
                        disabled={summaryStore.submitState.isLoading}
                      >
                        {t("actions.edit")}
                      </Button>
                    );
                  }

                  // Show Cancel/Save buttons when editing
                  if (summaryStore.isEditingSummary && summaryStore.hasSummaryData) {
                    if (!canEdit) return null; // No edit permission
                    return (
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          type="button"
                          onClick={handleCancelEdit}
                          disabled={summaryStore.submitState.isLoading}
                        >
                          {t("actions.cancel")}
                        </Button>
                        <SaveButton
                          text={
                            summaryStore.submitState.isLoading
                              ? t("actions.saving")
                              : t("actions.save_changes")
                          }
                          type="button"
                          onClick={handleSaveChanges}
                          loading={summaryStore.submitState.isLoading}
                          disabled={summaryStore.submitState.isLoading}
                        />
                      </div>
                    );
                  }

                  // Show Save button when creating new summary
                  if (!summaryStore.hasSummaryData) {
                    if (!canCreate) return null; // No create permission
                    return (
                      <SaveButton
                        text={
                          summaryStore.submitState.isLoading
                            ? t("actions.saving")
                            : t("actions.save")
                        }
                        type="button"
                        onClick={handleSaveSummary}
                        loading={summaryStore.submitState.isLoading}
                        disabled={summaryStore.submitState.isLoading}
                      />
                    );
                  }

                  return null;
                }}
              </Observer>
            </div>
          </div>
        </DetailPanelHeader>
        <DetailPanelContent className="p-4">
          <Observer>
            {() => {
              if (readonly && !summaryStore.hasSummaryData) {
                return (
                  <div className="py-8 text-center bg-muted/30 rounded-lg border border-dashed border-strong/50">
                    <p className="text-sm text-tertiary">Obstetric summary not added yet</p>
                  </div>
                );
              }
              if (readonly && summaryStore.hasSummaryData) {
                const items = [
                  { label: t("fields.gravida.label"), value: summaryStore.gravida.value },
                  { label: t("fields.para.label"), value: summaryStore.para.value },
                  { label: "Ectopic", value: summaryStore.totalEctopic.value },
                  { label: t("fields.miscarriages.label"), value: summaryStore.totalMiscarriages.value },
                  { label: t("fields.abortions.label"), value: summaryStore.totalAbortions.value },
                  { label: t("fields.living_children.label"), value: summaryStore.totalLivingChildren.value },
                ];
                return (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                    {items.map(({ label, value }) => (
                      <div key={label} className="flex items-center justify-between rounded-md border border-default bg-muted/40 px-3 py-1.5">
                        <span className="text-xs font-medium text-default">{label}</span>
                        <span className="ml-2 rounded bg-background px-1.5 py-0.5 text-xs font-semibold text-secondary tabular-nums border border-default">
                          {value || "0"}
                        </span>
                      </div>
                    ))}
                  </div>
                );
              }
              return (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                  <TextFormField
                    label={t("fields.gravida.label")}
                    field={summaryStore.gravida}
                    placeholder={t("fields.gravida.placeholder")}
                    className="col-span-1"
                    inputFormatters={[
                      digitsOnlyFormatter(),
                      lengthLimitingFormatter(2)
                    ]}
                    disabled={getIsFormDisabled()}
                  />

                  <TextFormField
                    label={t("fields.para.label")}
                    field={summaryStore.para}
                    placeholder={t("fields.para.placeholder")}
                    className="col-span-1"
                    inputFormatters={[
                      digitsOnlyFormatter(),
                      lengthLimitingFormatter(2)
                    ]}
                    disabled={getIsFormDisabled()}
                  />

                  <TextFormField
                    label="Ectopic"
                    field={summaryStore.totalEctopic}
                    placeholder={t("fields.para.placeholder")}
                    className="col-span-1"
                    inputFormatters={[
                      digitsOnlyFormatter(),
                      lengthLimitingFormatter(2)
                    ]}
                    disabled={getIsFormDisabled()}
                  />

                  <TextFormField
                    label={t("fields.miscarriages.label")}
                    field={summaryStore.totalMiscarriages}
                    placeholder={t("fields.miscarriages.placeholder")}
                    className="col-span-1"
                    inputFormatters={[
                      digitsOnlyFormatter(),
                      lengthLimitingFormatter(2)
                    ]}
                    disabled={getIsFormDisabled()}
                  />

                  <TextFormField
                    label={t("fields.abortions.label")}
                    field={summaryStore.totalAbortions}
                    placeholder={t("fields.abortions.placeholder")}
                    className="col-span-1"
                    inputFormatters={[
                      digitsOnlyFormatter(),
                      lengthLimitingFormatter(2)
                    ]}
                    disabled={getIsFormDisabled()}
                  />

                  <TextFormField
                    label={t("fields.living_children.label")}
                    field={summaryStore.totalLivingChildren}
                    placeholder={t("fields.living_children.placeholder")}
                    className="col-span-1"
                    inputFormatters={[
                      digitsOnlyFormatter(),
                      lengthLimitingFormatter(2)
                    ]}
                    disabled={getIsFormDisabled()}
                  />
                </div>
              );
            }}
          </Observer>
        </DetailPanelContent>
      </DetailPanelCard>
      <ConfirmationDialog
        open={showCancelWarning}
        onOpenChange={setShowCancelWarning}
        title={t("dialogs.unsaved.title")}
        description={t("dialogs.unsaved.summary_description")}
        confirmLabel={t("actions.discard")}
        cancelLabel={t("actions.keep_editing")}
        onConfirm={handleDiscardChanges}
        onCancel={handleStayEditing}
        variant="destructive"
      />
    </>
  );
}