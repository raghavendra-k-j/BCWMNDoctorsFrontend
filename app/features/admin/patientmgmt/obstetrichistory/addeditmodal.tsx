//add-obstetric-history-modal.tsx
import { SaveButton } from "@/features/shared/components/button/save-button";
import { Button } from "@/ui/components/button";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { Checkbox } from "@/ui/components/checkbox/checkbox";
import { SearchInput } from "@/ui/components/search-input/search-input";
import { Gender } from "@/domain/common/models/gender";
import BabyImg from "/illustrations/baby.svg";
import {
  ActionDialog,
  ActionDialogBody,
  ActionDialogCloseButton,
  ActionDialogContent,
  ActionDialogFooter,
  ActionDialogHeader,
  ActionDialogTitle
} from "@/ui/components/dialog/action-dialog";
// import { YearPicker } from "@/ui/components/date-field/year-picker";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { useObstetricHistoryStore } from "./context";
import { AlertTriangle } from "lucide-react";
import { lengthLimitingFormatter, digitsOnlyFormatter } from "@/ui/input-formatters";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/ui/components/accordion/accordion";
import { YearFormField } from "@/ui/components/date-field/year-picker";
import { CONCEPTION_METHOD_OPTIONS, MODE_OF_DELIVERY_OPTIONS, PREGNANCY_OUTCOME_OPTIONS, PREGNANCY_COMPLICATIONS } from "./config";
import { RecordButton, type TranscribeResult } from "@/features/transcribe";


export function generateObstetricPrompt(): string {
  return `You are a medical transcription assistant. Extract structured obstetric history data from the doctor's dictation.

Return ONLY a valid JSON object with the following fields (ONLY if mentioned in the dictation):
- pregnancyYear: string (year, e.g., "2020"). ONLY include if explicitly mentioned.
- conceptionMethod: CONTRACEPTION method used (one of ["Natural", "Barrier", "Cu-T", "IUD(Mirena)", "Implant", "Injectables", "OCP", "Sterilization", "Nil"]). ONLY include if explicitly mentioned. DO NOT default to "Nil" or "Natural".
- numberOfFetus: string (number, e.g., "1", "2", "3")
- gestationalAge: string (e.g., "38 weeks", "40")
- risks: string (comma-separated complications)
- remarks: string (any additional notes)
- planOfManagement: string (treatment plan or follow-up instructions)
- fetusDetails: array of objects (MUST have exactly numberOfFetus entries) with:
  - outcome: one of ["Live Birth", "Still birth", "IUD", "Neonatal Death", "Miscarriage", "Termination", "Others"]
  - deliveryMode: HOW this baby was delivered (one of ["Normal", "Forceps", "Vacuum", "Sequential Instrumental Del", "Pre-term CS", "Pre-term Vaginal Del", "LSCS"])
  - gender: one of ["male", "female", "other"]
  - weight: string (in grams, e.g., "3200")

DICTATION PATTERNS:
1. Sequential: "Number of fetus 2, baby 1 live birth normal delivery male 3200 grams, baby 2 live birth forceps female 2900 grams"
2. Narrative: "Twin pregnancy delivered at 38 weeks, first baby via forceps - live birth boy 3200 grams, second baby via vacuum - live birth girl 2900 grams"

Example 1 (Sequential):
Input: "Number of fetus 1, baby 1 live birth normal delivery female 3200 grams, gestational age 38 weeks"
Response: {"numberOfFetus": "1", "gestationalAge": "38 weeks", "fetusDetails": [{"outcome": "Live Birth", "deliveryMode": "Normal", "gender": "female", "weight": "3200"}]}

Example 2 (Twins):
Input: "Number of fetus 2, baby 1 outcome live birth delivery mode forceps gender male weight 3200, baby 2 outcome live birth delivery mode vacuum gender female weight 2900, gestational diabetes, plan follow up in 6 weeks"
Response: {"numberOfFetus": "2", "risks": "Gestational Diabetes", "planOfManagement": "Follow up in 6 weeks", "fetusDetails": [{"outcome": "Live Birth", "deliveryMode": "Forceps", "gender": "male", "weight": "3200"}, {"outcome": "Live Birth", "deliveryMode": "Vacuum", "gender": "female", "weight": "2900"}]}

CRITICAL RULES:
1. If numberOfFetus is mentioned, fetusDetails array MUST have EXACTLY that many entries
2. Listen for "baby 1", "baby 2", "first baby", "second baby" to identify individual fetus data
3. Each baby's data should be a separate object in the fetusDetails array
4. If only one baby is mentioned but numberOfFetus is 2, create 2 entries (second can be empty)
5. Return ONLY the JSON object, no explanations`;
}

interface AddObstetricHistoryModalProps {
  open: boolean;
  onClose: () => void;
  isEditing?: boolean;
  editingIndex?: number | null;
}

export function AddObstetricHistoryModal({
  open,
  onClose,
  isEditing,
}: AddObstetricHistoryModalProps) {
  const { t } = useTranslation([obstetricHistoryNamespace]);
  const store = useObstetricHistoryStore();
  const [showCancelWarning, setShowCancelWarning] = useState(false);
  const [isRiskSummaryOpen, setIsRiskSummaryOpen] = useState(true);
  const [complicationSearchQuery, setComplicationSearchQuery] = useState("");
  const prevOpenRef = useRef(open);

  useEffect(() => {
    // Only initialize when modal opens (transitions from closed to open)
    // and only if NOT in editing mode
    if (open && !prevOpenRef.current && !isEditing) {
      const nextPregnancyNo = store.ObstetricHistory.length + 1;
      store.initializeModalFields(nextPregnancyNo.toString());
    }
    prevOpenRef.current = open;
  }, [open, isEditing, store]);

  const handleSave = async () => {
    try {
      await store.saveModalData();
      onClose();
    } catch (error) {
      console.error("Failed to add obstetric history:", error);
    }
  };

  const handleCancelClick = () => {
    if (store.hasUnsavedModalChanges) {
      setShowCancelWarning(true);
    } else {
      store.resetModalFields();
      onClose();
    }
  };

  const handleDiscardModalChanges = () => {
    setShowCancelWarning(false);
    store.resetModalFields();
    onClose();
  };

  const handleStayInModal = () => {
    setShowCancelWarning(false);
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
      console.log("Transcription Data:", data);

      // Set pregnancy year
      if (data.pregnancyYear && store.modalFields.yearField) {
        // Robust extraction: find 4 digits (e.g. "2020", "Year 2020", "2020.")
        const yearMatch = String(data.pregnancyYear).match(/\d{4}/);
        if (yearMatch) {
          const year = parseInt(yearMatch[0]);
          if (!isNaN(year)) {
            store.modalFields.yearField.set(new Date(year, 0, 1));
          }
        }
      }

      // Set conception method (case-insensitive match)
      if (data.conceptionMethod && store.modalFields.conceptionMethodField) {
        const methodMatch = Array.from(CONCEPTION_METHOD_OPTIONS).find(
          (option) => option.toLowerCase() === data.conceptionMethod.toLowerCase()
        );
        if (methodMatch) {
          store.modalFields.conceptionMethodField.set(methodMatch);
        }
      }

      // Set number of fetus
      if (data.numberOfFetus && store.modalFields.numberOfFetusField) {
        store.modalFields.numberOfFetusField.set(data.numberOfFetus);
      }

      // Set gestational age
      if (data.gestationalAge && store.modalFields.gestationalAgeField) {
        store.modalFields.gestationalAgeField.set(data.gestationalAge);
      }

      // Set plan of management
      if (data.planOfManagement && store.modalFields.planofmangementField) {
        store.modalFields.planofmangementField.set(data.planOfManagement);
      }

      // Set risks
      if (data.risks && store.modalFields.risksField) {
        store.modalFields.risksField.set(data.risks);
        // Parse risks into selectedRisks array
        store.selectedRisks = data.risks.split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0);
      }

      // Set remarks
      if (data.remarks && store.modalFields.remarksField) {
        store.modalFields.remarksField.set(data.remarks);
      }

      // Set fetus details AFTER a small delay to ensure fields are created
      if (data.fetusDetails && Array.isArray(data.fetusDetails)) {
        // Use setTimeout to ensure the MobX reaction has created the fetus detail fields
        setTimeout(() => {
          console.log('Setting fetus details, store.fetusDetails.length:', store.fetusDetails.length);
          data.fetusDetails.forEach((fetusData: any, index: number) => {
            const fetus = store.fetusDetails[index];
            console.log(`Setting fetus ${index}:`, fetusData, 'Field exists:', !!fetus);
            if (fetus) {
              if (fetusData.outcome) {
                console.log(`  Setting outcome: ${fetusData.outcome}`);
                fetus.outcome.set(fetusData.outcome);
              }
              if (fetusData.deliveryMode) {
                const deliveryMatch = Array.from(MODE_OF_DELIVERY_OPTIONS).find(
                  (option) => option.toLowerCase() === fetusData.deliveryMode.toLowerCase()
                );
                if (deliveryMatch) {
                  console.log(`  Setting deliveryMode: ${deliveryMatch}`);
                  fetus.deliveryMode.set(deliveryMatch);
                }
              }
              if (fetusData.gender) {
                const genderMatch = Gender.values.find((g: Gender) =>
                  g.value?.toLowerCase() === fetusData.gender?.toLowerCase() ||
                  g.label?.toLowerCase() === fetusData.gender?.toLowerCase()
                );
                console.log(`  Setting gender: ${genderMatch?.value}`);
                fetus.gender.set(genderMatch || null);
              }
              if (fetusData.weight) {
                console.log(`  Setting weight: ${fetusData.weight}`);
                fetus.weight.set(fetusData.weight);
              }
            } else {
              console.warn(`Fetus field at index ${index} not found!`);
            }
          });
        }, 100); // 100ms delay to allow MobX reaction to complete
      }
    } catch (e) {
      console.error('Failed to parse obstetric transcription:', e);
      // Fallback: set as remarks if JSON parsing fails
      if (store.modalFields.remarksField) {
        store.modalFields.remarksField.set(text);
      }
    }
  };

  return (
    <>
      <ActionDialog
        open={open}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            handleCancelClick();
          }
        }}
      >
        <ActionDialogContent className="max-w-4xl min-h-60 h-full max-h-[700px]" aria-describedby={undefined}>
          <ActionDialogHeader>
            <ActionDialogTitle>
              {isEditing ? t("modals.edit.title") : t("modals.add.title")}
            </ActionDialogTitle>
            <div className="flex items-center gap-2">
              <RecordButton
                prompt={generateObstetricPrompt()}
                onResult={handleTranscriptionResult}
              />
              <ActionDialogCloseButton onClose={handleCancelClick} />
            </div>
          </ActionDialogHeader>

          <Observer>
            {() => (
              <ActionDialogBody className="p-6">
                <div className="grid grid-cols-12 gap-4">

                  {store.modalFields.pregnancyNo && (
                    <div className="col-span-4">
                      <TextFormField
                        id="input-pregnancy-no"
                        label={t("fields.pregnancy_no.label")}
                        placeholder={t("fields.pregnancy_no.placeholder")}
                        field={store.modalFields.pregnancyNo}
                        disabled={true}
                      />
                    </div>
                  )}

                  {store.modalFields.yearField && (
                    <div className="col-span-4">
                      <YearFormField
                        id="input-year"
                        label={t("fields.year.label")}
                        placeholder={t("fields.year.placeholder")}
                        field={store.modalFields.yearField}
                        disabled={store.modalSaveState.isLoading}
                      />
                    </div>
                  )}

                  {store.modalFields.conceptionMethodField && (
                    <div className="col-span-4">
                      <SelectFormField
                        id="input-conception-method"
                        label="Conception"
                        placeholder="Select method..."
                        field={store.modalFields.conceptionMethodField}
                        options={Array.from(CONCEPTION_METHOD_OPTIONS)}
                        optionValue={(option: string) => option}
                        optionLabel={(option: string) => option}
                        disabled={store.modalSaveState.isLoading}
                      />
                    </div>
                  )}




                  {store.modalFields.gestationalAgeField && (
                    <div className="col-span-4">
                      <TextFormField
                        id="input-gestational-age"
                        label={t("fields.gestational_age.label")}
                        placeholder={t("fields.gestational_age.placeholder")}
                        field={store.modalFields.gestationalAgeField}
                        disabled={store.modalSaveState.isLoading}
                        inputFormatters={[
                          digitsOnlyFormatter(),
                          lengthLimitingFormatter(2)
                        ]}
                      />
                    </div>
                  )}
                  {store.modalFields.numberOfFetusField && (
                    <div className="col-span-4">
                      <TextFormField
                        id="input-number-of-fetus"
                        label="# of Fetus"
                        placeholder="Enter number of fetus"
                        field={store.modalFields.numberOfFetusField}
                        disabled={store.modalSaveState.isLoading}
                        inputFormatters={[
                          digitsOnlyFormatter(),
                          lengthLimitingFormatter(2)
                        ]}
                      />
                    </div>
                  )}

                  {/* Fetus Details Section - Dynamic based on # of Fetus */}
                  <Observer>
                    {() => {
                      const numberOfFetusField = store.modalFields.numberOfFetusField;
                      const numberOfFetuses = parseInt(numberOfFetusField?.value || "0");
                      const hasValidationError = numberOfFetusField?.errorMessage;

                      // Only show table if there's a valid number and no validation errors
                      if (numberOfFetuses > 0 && !hasValidationError) {
                        // Helper function to check if a fetus row is complete
                        const isFetusRowComplete = (index: number): boolean => {
                          const fetus = store.fetusDetails[index];
                          if (!fetus) return false;
                          return (
                            (fetus.outcome.value !== null && fetus.outcome.value !== "") &&
                            (fetus.deliveryMode.value !== null && fetus.deliveryMode.value !== "") &&
                            (fetus.gender.value !== null) &&
                            (fetus.weight.value !== null && fetus.weight.value !== "")
                          );
                        };

                        // Helper function to check if user can fill a specific row
                        const canFillRow = (index: number): boolean => {
                          if (index === 0) return true; // First row is always fillable

                          // Allow filling if current row already has data (e.g., from transcription)
                          const currentFetus = store.fetusDetails[index];
                          const hasData = currentFetus && (
                            currentFetus.outcome.value !== null ||
                            currentFetus.deliveryMode.value !== null ||
                            currentFetus.gender.value !== null ||
                            (currentFetus.weight.value !== null && currentFetus.weight.value !== "")
                          );

                          if (hasData) return true;

                          // Otherwise, can only fill if previous row is complete
                          return isFetusRowComplete(index - 1);
                        };


                        return (
                          <div className="col-span-12">.
                            <Accordion type="single" collapsible defaultValue="fetus-details" className="w-full">
                              <AccordionItem value="fetus-details" className="border-0 rounded-(--input-radius) overflow-hidden shadow-sm">
                                <AccordionTrigger className="px-4 py-3 hover:no-underline bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700">
                                  <div className="flex items-center gap-2">
                                    <span className="text-lg">
                                      <div style={{ width: "30px", height: "30px" }}>
                                        <img src={BabyImg} alt="BabyImg" />
                                      </div>
                                    </span>
                                    {/* <img src={BabyImg} alt="BabyImg" /> */}

                                    <span className="text-sm font-semibold text-white">Fetus Details</span>
                                  </div>
                                </AccordionTrigger>
                                <AccordionContent className="px-0 pb-0  border border-strong border-t-0">
                                  {/* Table Header */}
                                  <div className="grid grid-cols-12 gap-3 px-3 py-2 border-b bg-background border-strong">
                                    <div className="col-span-1 text-xs font-semibold">#</div>
                                    <div className="col-span-3 text-xs font-semibold">
                                      Outcome<span className="text-destructive">*</span>
                                    </div>
                                    <div className="col-span-3 text-xs font-semibold">
                                      Delivery Mode<span className="text-destructive">*</span>
                                    </div>
                                    <div className="col-span-2 text-xs font-semibold">
                                      Gender<span className="text-destructive">*</span>
                                    </div>
                                    <div className="col-span-3 text-xs font-semibold">
                                      Birth Weight (grams)<span className="text-destructive">*</span>
                                    </div>
                                  </div>

                                  {/* Table Rows */}
                                  <div className="divide-y divide-strong ">
                                    {store.fetusDetails.map((fetus, index) => (
                                      <div
                                        key={index}
                                        className="grid grid-cols-12 gap-3 px-3 py-2 items-center"
                                      >
                                        {/* Row Number */}
                                        <div className="col-span-1">
                                          <div className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold">
                                            {index + 1}
                                          </div>
                                        </div>

                                        {/* Outcome */}
                                        <div className="col-span-3">
                                          <SelectFormField
                                            id={`input-fetus-outcome-${index}`}
                                            placeholder="Select..."
                                            field={fetus.outcome}
                                            options={Array.from(PREGNANCY_OUTCOME_OPTIONS)}
                                            optionValue={(option: string) => option}
                                            optionLabel={(option: string) => option}
                                            disabled={store.modalSaveState.isLoading || !canFillRow(index)}
                                            label=""
                                          />
                                        </div>

                                        {/* Delivery Mode */}
                                        <div className="col-span-3">
                                          <SelectFormField
                                            id={`input-fetus-delivery-mode-${index}`}
                                            placeholder="Delivery..."
                                            field={fetus.deliveryMode}
                                            options={Array.from(MODE_OF_DELIVERY_OPTIONS)}
                                            optionValue={(option: string) => option}
                                            optionLabel={(option: string) => option}
                                            disabled={store.modalSaveState.isLoading || !canFillRow(index)}
                                            label=""
                                          />
                                        </div>

                                        {/* Gender */}
                                        <div className="col-span-2">
                                          <SelectFormField
                                            id={`input-fetus-gender-${index}`}
                                            placeholder="Select..."
                                            field={fetus.gender}
                                            options={Gender.values}
                                            optionValue={(g: Gender) => g.value}
                                            optionLabel={(g: Gender) => g.label}
                                            disabled={store.modalSaveState.isLoading || !canFillRow(index)}
                                            label=""
                                          />
                                        </div>

                                        {/* Birth Weight */}
                                        <div className="col-span-3">
                                          <TextFormField
                                            id={`input-fetus-weight-${index}`}
                                            placeholder="Enter weight"
                                            field={fetus.weight}
                                            disabled={store.modalSaveState.isLoading || !canFillRow(index)}
                                            inputFormatters={[
                                              digitsOnlyFormatter(),
                                              lengthLimitingFormatter(5)
                                            ]}
                                            label=""
                                          />
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </AccordionContent>
                              </AccordionItem>
                            </Accordion>
                          </div>
                        );
                      }
                      return null;
                    }}
                  </Observer>


                  {/* Previous Pregnancy Complications Section */}
                  {store.modalFields.risksField && (
                    <div className="col-span-12">
                      <div className="space-y-3">
                        <h3 className="text-sm font-semibold text-on-surface">
                          Previous Pregnancy Complications
                        </h3>

                        {/* Risk Summary Accordion */}
                        {store.selectedRisks.length > 0 && (
                          <Accordion
                            type="single"
                            collapsible
                            value={isRiskSummaryOpen ? "risk-summary" : ""}
                            onValueChange={(value) => setIsRiskSummaryOpen(value === "risk-summary")}
                          >
                            <AccordionItem
                              value="risk-summary"
                              className="border border-destructive/20 bg-destructive/5 rounded-(--input-radius) overflow-hidden"
                            >
                              <AccordionTrigger className="px-3 py-2 hover:no-underline">
                                <div className="flex items-center justify-between w-full">
                                  <h4 className="text-sm font-medium text-destructive flex items-center gap-2">
                                    <AlertTriangle className="w-4 h-4" />
                                    Risk Summary
                                  </h4>
                                  <span className="bg-destructive text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full mr-2">
                                    {store.selectedRisks.length} Risk{store.selectedRisks.length !== 1 ? 's' : ''}
                                  </span>
                                </div>
                              </AccordionTrigger>
                              <AccordionContent className="px-3 pb-3 pt-0">
                                <div className="flex flex-wrap gap-2">
                                  {store.selectedRisks.map((risk, index) => (
                                    <div
                                      key={index}
                                      className="inline-content items-center gap-1.5 bg-destructive/10 text-destructive px-3 py-1 rounded-full text-sm
                                                   whitespace-normal break-words max-w-full"

                                    >
                                      <span>{risk}</span>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          store.removeRisk(risk);
                                        }}
                                        className="hover:text-destructive/70 transition-colors font-bold"
                                      >
                                        (x)
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          </Accordion>
                        )}

                        {/* Show Risk Text */}
                        {store.selectedRisks.length > 0 && (
                          <div className="text-sm text-black font-medium">
                            Show Risk
                          </div>
                        )}

                        {/* Search Input for Complications */}
                        <div>
                          <SearchInput
                            placeholder="Search complications to add..."
                            value={complicationSearchQuery}
                            onTextChanged={setComplicationSearchQuery}
                            className="bg-surface"
                          />
                        </div>

                        {/* Complications List - Visible only when searching */}
                        {complicationSearchQuery.trim().length > 0 && (
                          <div className="border border-strong rounded-(--input-radius) max-h-60 overflow-y-auto animate-in slide-in-from-top-2">
                            <div className="divide-y divide-default">
                              {PREGNANCY_COMPLICATIONS
                                .filter(c => c.toLowerCase().includes(complicationSearchQuery.toLowerCase()))
                                .map((complication, index) => {
                                  const isChecked = store.selectedRisks.includes(complication);
                                  return (
                                    <div
                                      key={index}
                                      className="flex items-center justify-between px-4 py-3 hover:bg-surface-container transition-colors"
                                    >
                                      <span className="text-sm text-on-surface">{complication}</span>
                                      <div className="flex items-center gap-2">
                                        <label htmlFor={`complication-${index}`} className="text-xs font-medium text-destructive cursor-pointer select-none">
                                          Mark as Risk
                                        </label>
                                        <Checkbox
                                          id={`complication-${index}`}
                                          checked={isChecked}
                                          onCheckedChange={() => store.toggleRisk(complication)}
                                        />
                                      </div>
                                    </div>
                                  );
                                })}
                              {PREGNANCY_COMPLICATIONS.filter(c => c.toLowerCase().includes(complicationSearchQuery.toLowerCase())).length === 0 && (
                                <div className="p-4 text-center text-sm text-tertiary">
                                  No matching complications found.
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Free Text Input */}
                        {store.modalFields.riskInputField && (
                          <div className="flex gap-3">
                            <div className="flex-1">
                              <TextFormField
                                id="input-risks-other"
                                label="Other Risk/s (Free text):"
                                placeholder="Enter other risk factors..."
                                field={store.modalFields.riskInputField}
                                disabled={store.modalSaveState.isLoading}
                              />
                            </div>
                            <div className="flex items-end">
                              <Button
                                type="button"
                                variant="destructive"
                                className="whitespace-nowrap"
                                disabled={store.modalSaveState.isLoading}
                                onClick={() => {
                                  const val = store.modalFields.riskInputField?.value;
                                  if (val && val.trim().length > 0) {
                                    store.addRisk(val.trim());
                                    store.modalFields.riskInputField?.set("");
                                  }
                                }}
                              >
                                + Mark as Risk
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}


                  {store.modalFields.remarksField && (
                    <div className="col-span-12">
                      <TextareaFormField
                        id="input-remarks"
                        label={t("fields.remarks.label")}
                        placeholder={t("fields.remarks.placeholder")}
                        field={store.modalFields.remarksField}
                        rows={3}
                        disabled={store.modalSaveState.isLoading}
                      />
                    </div>
                  )}

                  {store.modalFields.planofmangementField && (
                    <div className="col-span-12">
                      <TextareaFormField
                        id="input-planofmangement"
                        label={t("fields.planofmangement.label")}
                        placeholder={t("fields.planofmangement.placeholder")}
                        field={store.modalFields.planofmangementField}
                        rows={3}
                        disabled={store.modalSaveState.isLoading}
                      />
                    </div>
                  )}
                </div>
              </ActionDialogBody>

            )}
          </Observer>

          <Observer>
            {() => (
              <ActionDialogFooter>
                <Button
                  variant="outline"
                  onClick={handleCancelClick}
                  disabled={store.modalSaveState.isLoading}
                >
                  {t("actions.cancel")}
                </Button>
                <SaveButton
                  text={
                    isEditing
                      ? store.modalSaveState.isLoading
                        ? t("actions.saving")
                        : t("actions.save_changes")
                      : store.modalSaveState.isLoading
                        ? t("actions.adding")
                        : t("actions.save")
                  }
                  onClick={handleSave}
                  loading={store.modalSaveState.isLoading}
                  disabled={store.modalSaveState.isLoading}
                />
              </ActionDialogFooter>
            )}
          </Observer>
        </ActionDialogContent>
      </ActionDialog>

      {/* Warning Dialog for Unsaved Changes in Modal */}
      <ConfirmationDialog
        open={showCancelWarning}
        onOpenChange={setShowCancelWarning}
        title={t("dialogs.unsaved.title")}
        description={t("dialogs.unsaved.modal_description")}
        confirmLabel={t("actions.discard")}
        cancelLabel={t("actions.stay")}
        onConfirm={handleDiscardModalChanges}
        onCancel={handleStayInModal}
        variant="destructive"
      />
    </>
  );
}