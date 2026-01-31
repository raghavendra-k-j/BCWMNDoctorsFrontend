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
import { useObstetricHistoryStore } from "./context";
import { ConfirmationDialog } from "@/ui/components/alert-dialog";
import { RecordButton, type TranscribeResult } from "@/features/transcribe";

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
  const [showCancelWarning, setShowCancelWarning] = useState(false);

  const handleSaveSummary = async () => {
    const ok = await store.submitForm();
    if (ok !== false) {
      store.isEditingSummary = false;
    }
  };

  const handleCancelEdit = () => {
    if (store.hasUnsavedChanges) {
      setShowCancelWarning(true);
    } else {
      store.revertToInitialValues();
      store.isEditingSummary = false;
    }
  };

  const handleDiscardChanges = () => {
    setShowCancelWarning(false);
    store.revertToInitialValues();
    store.isEditingSummary = false;
  };

  const handleStayEditing = () => {
    setShowCancelWarning(false);
  };

  const handleSaveChanges = async () => {
    if (!store.validateSummaryFields()) return;
    const ok = await store.submitForm();
    if (ok !== false) {
      store.isEditingSummary = false;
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
      console.log("Obstetric Summary Transcription Data:", data);

      // Set gravida
      if (data.gravida && store.gravida) {
        store.gravida.set(data.gravida);
      }

      // Set para
      if (data.para && store.para) {
        store.para.set(data.para);
      }

      // Set ectopic
      if (data.ectopic !== undefined && store.totalEctopic) {
        store.totalEctopic.set(data.ectopic);
      }

      // Set miscarriages
      if (data.miscarriages !== undefined && store.totalMiscarriages) {
        store.totalMiscarriages.set(data.miscarriages);
      }

      // Set abortions
      if (data.abortions !== undefined && store.totalAbortions) {
        store.totalAbortions.set(data.abortions);
      }

      // Set living children
      if (data.livingChildren !== undefined && store.totalLivingChildren) {
        store.totalLivingChildren.set(data.livingChildren);
      }
    } catch (e) {
      console.error('Failed to parse obstetric summary transcription:', e);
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
                  if (readonly) return null;
                  // Show RecordButton only when editing or creating (not in read-only mode)
                  if (store.isEditingSummary || !store.hasSummaryData) {
                    return (
                      <RecordButton
                        prompt={generateObstetricSummaryPrompt()}
                        onResult={handleTranscriptionResult}
                      />
                    );
                  }
                  return null;
                }}
              </Observer>
              <Observer>
                {() => {
                  if (readonly) return null;
                  if (store.hasSummaryData && !store.isEditingSummary) {
                    return (
                      <Button
                        variant="outline"
                        type="button"
                        onClick={() => (store.isEditingSummary = true)}
                        disabled={store.submitState.isLoading}
                      >
                        {t("actions.edit")}
                      </Button>
                    );
                  }

                  if (store.isEditingSummary && store.hasSummaryData) {
                    return (
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          type="button"
                          onClick={handleCancelEdit}
                          disabled={store.submitState.isLoading}
                        >
                          {t("actions.cancel")}
                        </Button>
                        <SaveButton
                          text={
                            store.submitState.isLoading
                              ? t("actions.saving")
                              : t("actions.save_changes")
                          }
                          type="button"
                          onClick={handleSaveChanges}
                          loading={store.submitState.isLoading}
                          disabled={store.submitState.isLoading}
                        />
                      </div>
                    );
                  }

                  if (!store.hasSummaryData) {
                    return (
                      <SaveButton
                        text={
                          store.submitState.isLoading
                            ? t("actions.saving")
                            : t("actions.save")
                        }
                        type="button"
                        onClick={handleSaveSummary}
                        loading={store.submitState.isLoading}
                        disabled={store.submitState.isLoading}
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
              if (readonly && !store.hasSummaryData) {
                return (
                  <div className="py-8 text-center bg-muted/30 rounded-lg border border-dashed border-strong/50">
                    <p className="text-sm text-tertiary">Obstetric summary not added yet</p>
                  </div>
                );
              }
              return (
                <div className="flex gap-6">
                  <TextFormField
                    label={t("fields.gravida.label")}
                    field={store.gravida}
                    placeholder={t("fields.gravida.placeholder")}
                    className="col-span-1"
                    inputFormatters={[
                      digitsOnlyFormatter(),
                      lengthLimitingFormatter(3)
                    ]}
                    disabled={
                      (store.hasSummaryData && !store.isEditingSummary) ||
                      store.submitState.isLoading
                    }
                  />

                  <TextFormField
                    label={t("fields.para.label")}
                    field={store.para}
                    placeholder={t("fields.para.placeholder")}
                    className="col-span-1"
                    inputFormatters={[
                      digitsOnlyFormatter(),
                      lengthLimitingFormatter(3)
                    ]}
                    disabled={
                      (store.hasSummaryData && !store.isEditingSummary) ||
                      store.submitState.isLoading
                    }
                  />

                  <TextFormField
                    label="Ectopic"
                    field={store.totalEctopic}
                    placeholder={t("fields.para.placeholder")}
                    className="col-span-1"
                    inputFormatters={[
                      digitsOnlyFormatter(),
                      lengthLimitingFormatter(3)
                    ]}
                    disabled={
                      (store.hasSummaryData && !store.isEditingSummary) ||
                      store.submitState.isLoading
                    }
                  />

                  <TextFormField
                    label={t("fields.miscarriages.label")}
                    field={store.totalMiscarriages}
                    placeholder={t("fields.miscarriages.placeholder")}
                    className="col-span-1"
                    inputFormatters={[
                      digitsOnlyFormatter(),
                      lengthLimitingFormatter(3)
                    ]}
                    disabled={
                      (store.hasSummaryData && !store.isEditingSummary) ||
                      store.submitState.isLoading
                    }
                  />

                  <TextFormField
                    label={t("fields.abortions.label")}
                    field={store.totalAbortions}
                    placeholder={t("fields.abortions.placeholder")}
                    className="col-span-1"
                    inputFormatters={[
                      digitsOnlyFormatter(),
                      lengthLimitingFormatter(3)
                    ]}
                    disabled={
                      (store.hasSummaryData && !store.isEditingSummary) ||
                      store.submitState.isLoading
                    }
                  />

                  <TextFormField
                    label={t("fields.living_children.label")}
                    field={store.totalLivingChildren}
                    placeholder={t("fields.living_children.placeholder")}
                    className="col-span-1"
                    inputFormatters={[
                      digitsOnlyFormatter(),
                      lengthLimitingFormatter(3)
                    ]}
                    disabled={
                      (store.hasSummaryData && !store.isEditingSummary) ||
                      store.submitState.isLoading
                    }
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