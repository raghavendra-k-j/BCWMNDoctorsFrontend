// Updated page.tsx with unsaved changes warning
import { SaveButton } from "@/features/shared/components/button/save-button";
import {
  DetailPanelCard,
  DetailPanelContent,
  DetailPanelHeader,
  DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Button } from "@/ui/components/button";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import { useBlocker, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { pregnancyNamespace } from "@/i18n/namespaces";
import { cn } from "@/ui/utils/cn";
import { CurrentPregnancyContext, useCurrentPregnancyStore } from "./context";
import { CurrentPregnancyStore } from "./store";
import { MODE_OF_CONCEPTION_OPTIONS } from "./config";
import { RecordButton, type TranscribeResult } from "@/features/transcribe";

export function generateCurrentPregnancyPrompt(): string {
  return `You are a medical transcription assistant. Extract structured current pregnancy data from the doctor's dictation.

Return ONLY a valid JSON object with the following fields (ONLY if mentioned in the dictation):
- lmpDate: string (Last Menstrual Period date in ISO format, e.g., "2024-01-15")
- eddDate: string (Expected Date of Delivery in ISO format, e.g., "2024-10-22")
- scanEddDate: string (Scan-based EDD in ISO format, e.g., "2024-10-25")
- modeOfConception: string (one of ["Nil", "Natural", "Barrier", "Cu-T", "IUD(Mirena)", "Implant", "Injectables", "OCP", "Sterilization"])

Example: "Last menstrual period was January 15th 2024, expected delivery date October 22nd 2024, scan shows EDD October 25th, natural conception"
Response: {"lmpDate": "2024-01-15", "eddDate": "2024-10-22", "scanEddDate": "2024-10-25", "modeOfConception": "Natural"}

IMPORTANT: Return ONLY the JSON object. Dates should be in YYYY-MM-DD format.`;
}


// ============================================================================
// CREATE FORM - For new pregnancy entry
// ============================================================================
function CreatePregnancyForm() {
  const { t } = useTranslation([pregnancyNamespace]);
  const store = useCurrentPregnancyStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await store.createNewPregnancy();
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
      console.log("Current Pregnancy Transcription Data:", data);

      // Parse and set LMP date
      if (data.lmpDate && store.lmpDate) {
        const lmpDate = new Date(data.lmpDate);
        if (!isNaN(lmpDate.getTime())) {
          store.lmpDate.set(lmpDate);
        }
      }

      // Parse and set EDD date
      if (data.eddDate && store.eddDate) {
        const eddDate = new Date(data.eddDate);
        if (!isNaN(eddDate.getTime())) {
          store.eddDate.set(eddDate);
        }
      }

      // Parse and set Scan EDD date
      if (data.scanEddDate && store.scanEddDate) {
        const scanEddDate = new Date(data.scanEddDate);
        if (!isNaN(scanEddDate.getTime())) {
          store.scanEddDate.set(scanEddDate);
        }
      }

      // Set mode of conception (case-insensitive match)
      if (data.modeOfConception && store.modeOfConception) {
        const modeMatch = Array.from(MODE_OF_CONCEPTION_OPTIONS).find(
          (option) => option.toLowerCase() === data.modeOfConception.toLowerCase()
        );
        if (modeMatch) {
          store.modeOfConception.set(modeMatch);
        }
      }
    } catch (e) {
      console.error('Failed to parse current pregnancy transcription:', e);
    }
  };

  return (
    <form onSubmit={handleSubmit} autoComplete="off">
      <DetailPanelCard>
        <DetailPanelHeader>
          <div className="flex justify-between items-center">
            <DetailPanelTitle>{t("section_current_pregnancy_title")}</DetailPanelTitle>
            <div className="flex items-center gap-2">
              <RecordButton
                prompt={generateCurrentPregnancyPrompt()}
                onResult={handleTranscriptionResult}
              />
              <SaveButton
                text={store.submitState.isLoading ? t("button_saving") : t("button_save")}
                type="submit"
                loading={store.submitState.isLoading}
                disabled={store.submitState.isLoading}
              />
            </div>
          </div>
        </DetailPanelHeader>

        <DetailPanelContent className="p-6">
          <Observer>
            {() => (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <DateFormField
                    id="input-lmp-date"
                    label={t("field_lmp_date_label")}
                    placeholder={t("field_lmp_date_placeholder")}
                    field={store.lmpDate}
                    disabled={store.submitState.isLoading}
                  />

                  <DateFormField
                    id="input-edd-date"
                    label={t("field_edd_date_label")}
                    placeholder={t("field_edd_date_placeholder")}
                    field={store.eddDate}
                    disabled={store.submitState.isLoading}
                  />

                  <DateFormField
                    id="input-scan-edd-date"
                    label={t("field_scan_edd_date_label")}
                    placeholder={t("field_scan_edd_date_placeholder")}
                    field={store.scanEddDate}
                    disabled={store.submitState.isLoading}
                  />

                  <SelectFormField
                    id="input-mode-of-conception"
                    label="Mode of Conception"
                    placeholder="Select mode of conception..."
                    field={store.modeOfConception}
                    options={Array.from(MODE_OF_CONCEPTION_OPTIONS)}
                    optionValue={(option: string) => option}
                    optionLabel={(option: string) => option}
                    disabled={store.submitState.isLoading}
                  />

                </div>


              </div>
            )}
          </Observer>
        </DetailPanelContent>
      </DetailPanelCard>
    </form>
  );
}

// ============================================================================
// VIEW SCREEN - Display saved pregnancy data (read-only)
// ============================================================================
function ViewPregnancyScreen() {
  const { t } = useTranslation([pregnancyNamespace]);
  const store = useCurrentPregnancyStore();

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
      console.log("Current Pregnancy Transcription Data (View Mode):", data);

      // Parse and set LMP date
      if (data.lmpDate && store.lmpDate) {
        const lmpDate = new Date(data.lmpDate);
        if (!isNaN(lmpDate.getTime())) {
          store.lmpDate.set(lmpDate);
        }
      }

      // Parse and set EDD date
      if (data.eddDate && store.eddDate) {
        const eddDate = new Date(data.eddDate);
        if (!isNaN(eddDate.getTime())) {
          store.eddDate.set(eddDate);
        }
      }

      // Parse and set Scan EDD date
      if (data.scanEddDate && store.scanEddDate) {
        const scanEddDate = new Date(data.scanEddDate);
        if (!isNaN(scanEddDate.getTime())) {
          store.scanEddDate.set(scanEddDate);
        }
      }

      // Set mode of conception (case-insensitive match)
      if (data.modeOfConception && store.modeOfConception) {
        const modeMatch = Array.from(MODE_OF_CONCEPTION_OPTIONS).find(
          (option) => option.toLowerCase() === data.modeOfConception.toLowerCase()
        );
        if (modeMatch) {
          store.modeOfConception.set(modeMatch);
        }
      }
    } catch (e) {
      console.error('Failed to parse current pregnancy transcription:', e);
    }
  };

  return (
    <DetailPanelCard>
      <DetailPanelHeader>
        <div className="flex justify-between items-center">
          <DetailPanelTitle>{t("section_current_pregnancy_title")}</DetailPanelTitle>
          <div className="flex items-center gap-2">
            <RecordButton
              prompt={generateCurrentPregnancyPrompt()}
              onResult={handleTranscriptionResult}
            />
            <Button variant="outline" onClick={() => store.enterEditMode()}>
              {t("button_edit")}
            </Button>
          </div>
        </div>
      </DetailPanelHeader>

      <DetailPanelContent className="p-6">
        <Observer>
          {() => (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <DateFormField
                  id="view-lmp-date"
                  label={t("field_lmp_date_label")}
                  placeholder={t("field_lmp_date_placeholder")}
                  field={store.lmpDate}
                  disabled={true}
                />

                <DateFormField
                  id="view-edd-date"
                  label={t("field_edd_date_label")}
                  placeholder={t("field_edd_date_placeholder")}
                  field={store.eddDate}
                  disabled={true}
                />

                <DateFormField
                  id="view-scan-edd-date"
                  label={t("field_scan_edd_date_label")}
                  placeholder={t("field_scan_edd_date_placeholder")}
                  field={store.scanEddDate}
                  disabled={true}
                />


                <SelectFormField
                  id="view-mode-of-conception"
                  label="Mode of Conception"
                  placeholder="Select mode of conception..."
                  field={store.modeOfConception}
                  options={Array.from(MODE_OF_CONCEPTION_OPTIONS)}
                  optionValue={(option: string) => option}
                  optionLabel={(option: string) => option}
                  disabled={true}
                />
              </div>


            </div>
          )}
        </Observer>
      </DetailPanelContent>
    </DetailPanelCard>
  );
}

// ============================================================================
// EDIT SCREEN - Modify existing pregnancy data
// ============================================================================
function EditPregnancyScreen() {
  const { t } = useTranslation([pregnancyNamespace]);
  const store = useCurrentPregnancyStore();
  const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await store.updateExistingPregnancy();
  };

  const handleCancel = () => {
    // Check for unsaved changes
    if (store.hasUnsavedChanges) {
      setShowUnsavedChangesDialog(true);
    } else {
      store.cancelEdit();
    }
  };

  const handleCancelWithRevert = () => {
    setShowUnsavedChangesDialog(false);
    store.cancelEdit();
  };

  const handleStayOnPage = () => {
    setShowUnsavedChangesDialog(false);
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
      console.log("Current Pregnancy Transcription Data (Edit Mode):", data);

      // Parse and set LMP date
      if (data.lmpDate && store.lmpDate) {
        const lmpDate = new Date(data.lmpDate);
        if (!isNaN(lmpDate.getTime())) {
          store.lmpDate.set(lmpDate);
        }
      }

      // Parse and set EDD date
      if (data.eddDate && store.eddDate) {
        const eddDate = new Date(data.eddDate);
        if (!isNaN(eddDate.getTime())) {
          store.eddDate.set(eddDate);
        }
      }

      // Parse and set Scan EDD date
      if (data.scanEddDate && store.scanEddDate) {
        const scanEddDate = new Date(data.scanEddDate);
        if (!isNaN(scanEddDate.getTime())) {
          store.scanEddDate.set(scanEddDate);
        }
      }

      // Set mode of conception (case-insensitive match)
      if (data.modeOfConception && store.modeOfConception) {
        const modeMatch = Array.from(MODE_OF_CONCEPTION_OPTIONS).find(
          (option) => option.toLowerCase() === data.modeOfConception.toLowerCase()
        );
        if (modeMatch) {
          store.modeOfConception.set(modeMatch);
        }
      }
    } catch (e) {
      console.error('Failed to parse current pregnancy transcription:', e);
    }
  };

  return (
    <>
      <form onSubmit={handleSubmit} autoComplete="off">
        <DetailPanelCard>
          <DetailPanelHeader>
            <div className="flex justify-between items-center">
              <DetailPanelTitle>{t("section_current_pregnancy_title")} - Edit</DetailPanelTitle>
              <div className="flex items-center gap-2">
                <RecordButton
                  prompt={generateCurrentPregnancyPrompt()}
                  onResult={handleTranscriptionResult}
                />
                <Button
                  variant="outline"
                  type="button"
                  onClick={handleCancel}
                  disabled={store.submitState.isLoading}
                >
                  {t("button_cancel")}
                </Button>
                <SaveButton
                  text={
                    store.submitState.isLoading
                      ? t("button_saving")
                      : t("button_save_changes")
                  }
                  type="submit"
                  loading={store.submitState.isLoading}
                  disabled={store.submitState.isLoading}
                />
              </div>
            </div>
          </DetailPanelHeader>

          <DetailPanelContent className="p-6">
            <Observer>
              {() => (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <DateFormField
                      id="edit-lmp-date"
                      label={t("field_lmp_date_label")}
                      placeholder={t("field_lmp_date_placeholder")}
                      field={store.lmpDate}
                      disabled={store.submitState.isLoading}
                    />

                    <DateFormField
                      id="edit-edd-date"
                      label={t("field_edd_date_label")}
                      placeholder={t("field_edd_date_placeholder")}
                      field={store.eddDate}
                      disabled={store.submitState.isLoading}
                    />

                    <DateFormField
                      id="edit-scan-edd-date"
                      label={t("field_scan_edd_date_label")}
                      placeholder={t("field_scan_edd_date_placeholder")}
                      field={store.scanEddDate}
                      disabled={store.submitState.isLoading}
                    />

                    <SelectFormField
                      id="edit-mode-of-conception"
                      label="Mode of Conception"
                      placeholder="Select mode of conception..."
                      field={store.modeOfConception}
                      options={Array.from(MODE_OF_CONCEPTION_OPTIONS)}
                      optionValue={(option: string) => option}
                      optionLabel={(option: string) => option}
                      disabled={store.submitState.isLoading}
                    />
                  </div>

                </div>
              )}
            </Observer>
          </DetailPanelContent>
        </DetailPanelCard>
      </form>

      <ConfirmationDialog
        open={showUnsavedChangesDialog}
        onOpenChange={setShowUnsavedChangesDialog}
        title="Unsaved Changes"
        description="You have unsaved changes. Are you sure you want to cancel? Your changes will be lost."
        confirmLabel="Discard Changes"
        cancelLabel="Stay on Page"
        onConfirm={handleCancelWithRevert}
        onCancel={handleStayOnPage}
        variant="destructive"
      />
    </>
  );
}

// ============================================================================
// PAGE INNER - Handles loading and mode switching
// ============================================================================
function PageInner() {
  const { t } = useTranslation([pregnancyNamespace]);
  const store = useCurrentPregnancyStore();
  const { patientId } = useParams<{ patientId: string }>();
  const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);

  const hasLoadedRef = useRef(false);

  // Navigation blocker for unsaved changes
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      store.hasUnsavedChanges &&
      currentLocation.pathname !== nextLocation.pathname
  );

  useEffect(() => {
    if (patientId && !hasLoadedRef.current) {
      console.log("🔄 Loading pregnancy data for patient:", patientId);
      store.loadPregnancyData(Number(patientId));
      hasLoadedRef.current = true;
    }
  }, [patientId]);

  useEffect(() => {
    hasLoadedRef.current = false;
  }, [patientId]);

  // Handle navigation blocker
  useEffect(() => {
    if (blocker.state === "blocked") {
      setShowUnsavedChangesDialog(true);
    }
  }, [blocker.state]);

  const handleDiscardChanges = () => {
    setShowUnsavedChangesDialog(false);
    blocker.proceed?.();
  };

  const handleStayOnPage = () => {
    setShowUnsavedChangesDialog(false);
    blocker.reset?.();
  };

  return (
    <AdminFixedMain>
      <AdminScrollableContainer>
        <Observer>
          {() => {
            console.log("🎯 Render - Mode:", store.mode, "Load State:", store.loadState);

            // Loading state
            if (store.loadState.isLoading) {
              return (
                <div className="flex items-center justify-center h-full">
                  <AdminPageLoader />
                </div>
              );
            }

            // Error state
            if (store.loadState.isError) {
              return (
                <div className="flex items-center justify-center h-full">
                  <AdminPageError
                    appError={store.loadState.error}
                    onRetry={() => {
                      if (patientId) {
                        hasLoadedRef.current = false;
                        store.loadPregnancyData(Number(patientId));
                        hasLoadedRef.current = true;
                      }
                    }}
                  />
                </div>
              );
            }

            // Loaded - show appropriate screen based on mode
            if (store.loadState.isLoaded) {
              return (
                <>
                  <div className={cn("space-y-5 p-5")}>
                    {store.mode === "create" && <CreatePregnancyForm />}
                    {store.mode === "view" && <ViewPregnancyScreen />}
                    {store.mode === "edit" && <EditPregnancyScreen />}
                  </div>

                  <ConfirmationDialog
                    open={showUnsavedChangesDialog}
                    onOpenChange={setShowUnsavedChangesDialog}
                    title="Unsaved Changes"
                    description="You have unsaved changes. Are you sure you want to leave this page? Your changes will be lost."
                    confirmLabel="Discard Changes"
                    cancelLabel="Stay on Page"
                    onConfirm={handleDiscardChanges}
                    onCancel={handleStayOnPage}
                    variant="destructive"
                  />
                </>
              );
            }

            return null;
          }}
        </Observer>
      </AdminScrollableContainer>
    </AdminFixedMain>
  );
}

// ============================================================================
// MAIN PAGE COMPONENT
// ============================================================================
export default function CurrentPregnancyPage() {
  const { t } = useTranslation([pregnancyNamespace]);
  const storeRef = useRef<CurrentPregnancyStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = new CurrentPregnancyStore({
      t: t
    });
  }
  const store = storeRef.current;

  return (
    <CurrentPregnancyContext.Provider value={store}>
      <PageInner />
    </CurrentPregnancyContext.Provider>
  );
}

export { useCurrentPregnancyStore } from "./context";