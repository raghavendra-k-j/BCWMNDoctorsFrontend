//add-obstetric-history-drawer.tsx
import { SaveButton } from "@/features/shared/components/button/save-button";
import { Button } from "@/ui/components/button";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { SearchInput } from "@/ui/components/search-input/search-input";
import { Gender } from "@/domain/common/models/gender";
import BabyImg from "/illustrations/fetus.png";
export { BabyImg };
import {
  Drawer,
  DrawerContent,
} from "@/ui/components/drawer";
import { QuickDrawerHeader, QuickDrawerBody, QuickDrawerFooter } from "@/features/shared/components/admin-containers/quick-drawer-voice";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, useMemo } from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { useObstetricHistoryStore } from "../context";
import { AlertTriangle, TrashIcon } from "lucide-react";
import { lengthLimitingFormatter, digitsOnlyFormatter } from "@/ui/input-formatters";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/ui/components/accordion/accordion";
import { YearFormField } from "@/ui/components/date-field/year-picker";
import { GestationalAgeInput } from "@/features/admin/patientmgmt/currentpregnancy/component/ga-input";
import { normalizeGAForInput } from "@/features/admin/patientmgmt/currentpregnancy/component/ga-utils";
import { CONCEPTION_METHOD_OPTIONS, MODE_OF_DELIVERY_OPTIONS, PREGNANCY_OUTCOME_OPTIONS, MODE_OF_TERMINATION_OPTIONS, TEAR_DETAILS_OPTIONS } from "../const/config";
import { RecordButton, type TranscribeResult } from "@/features/transcribe";
import { TableWithForm, type TableWithFormColumn } from "@/features/shared/components/datatable/table-with-form";
import { TooltipView } from "@/ui/components/tooltip/tooltip";
import { errorToast } from "@/ui/components/toast";
import { cn } from "@/ui/utils/cn";
import { logger } from "@/core/utils/logger";
import { MAX_70 } from "@/domain/common/const/textarea-const";


export function generateObstetricPrompt(knownComplications: string[] = []): string {
  const complicationsHint = knownComplications.length > 0
    ? `. Try to match these system names: ${knownComplications.join(", ")}`
    : "";

  const conceptionOptions = Array.from(CONCEPTION_METHOD_OPTIONS).map(o => `"${o}"`).join(", ");
  const tearOptions = Array.from(TEAR_DETAILS_OPTIONS).map(o => `"${o}"`).join(", ");
  const deliveryOptions = Array.from(MODE_OF_DELIVERY_OPTIONS).map(o => `"${o}"`).join(", ");
  const terminationOptions = Array.from(MODE_OF_TERMINATION_OPTIONS).map(o => `"${o}"`).join(", ");

  return `You are a medical transcription assistant. Extract structured obstetric history data from the doctor's dictation.

Return ONLY a valid JSON object with the following fields (ONLY if mentioned in the dictation):
- pregnancyYear: string (year, e.g., "2020"). ONLY include if explicitly mentioned.
- conceptionMethod: Mode of conception used (one of [${conceptionOptions}]). ONLY include if explicitly mentioned.
- numberOfFetus: string (number, e.g., "1", "2", "3")
- gestationalAge: string (e.g., "38W 3D", "40W", "3D")
- complications: array of objects with:
  - name: string (e.g., "Gestational Diabetes"${complicationsHint})
  - isRisk: boolean (true if mentioned as a risk)
  - management: string (treatment plan for this specific complication)
- remarks: string (any additional notes)
- fetusDetails: array of objects (MUST have exactly numberOfFetus entries) with:
  - outcome: one of ["Live Birth", "Still birth", "IUD", "Neonatal Death", "Miscarriage", "Termination", "Others"]
  - deliveryMode: HOW this baby was delivered or terminated (one of [${deliveryOptions}] OR [${terminationOptions}])
  - gender: one of ["male", "female", "other"]
  - weight: string (in grams, e.g., "3200")
- tearDetails: Tear degree details (one of [${tearOptions}]). ONLY if mentioned.

DICTATION PATTERNS:
1. Sequential: "Number of fetus 2, baby 1 live birth normal delivery male 3200 grams, baby 2 live birth forceps female 2900 grams"
2. Narrative: "Twin pregnancy delivered at 38 weeks, first baby via forceps - live birth boy 3200 grams, second baby via vacuum - live birth girl 2900 grams"

Example 1 (Sequential):
Input: "Number of fetus 1, baby 1 live birth normal delivery female 3200 grams, gestational age 38 weeks"
Response: {"numberOfFetus": "1", "gestationalAge": "38W", "fetusDetails": [{"outcome": "Live Birth", "deliveryMode": "Normal", "gender": "female", "weight": "3200"}]}

Example 2 (Twins):
Input: "Number of fetus 2, baby 1 outcome live birth delivery mode forceps gender male weight 3200, baby 2 outcome live birth delivery mode vacuum gender female weight 2900, gestational diabetes, plan follow up in 6 weeks"
Response: {"numberOfFetus": "2",  "fetusDetails": [{"outcome": "Live Birth", "deliveryMode": "Forceps", "gender": "male", "weight": "3200"}, {"outcome": "Live Birth", "deliveryMode": "Vacuum", "gender": "female", "weight": "2900"}]}

CRITICAL RULES:
1. If numberOfFetus is mentioned, fetusDetails array MUST have EXACTLY that many entries
2. Listen for "baby 1", "baby 2", "first baby", "second baby" to identify individual fetus data
3. Each baby's data should be a separate object in the fetusDetails array
4. If only one baby is mentioned but numberOfFetus is 2, create 2 entries (second can be empty)
5. Return ONLY the JSON object, no explanations`;
}

interface AddObstetricHistoryDrawerProps {
  open: boolean;
  onClose: () => void;
  isEditing?: boolean;
  editingIndex?: number | null;
  canEdit?: boolean;
  canCreate?: boolean;
}

export function AddObstetricHistoryDrawer({
  open,
  onClose,
  isEditing,
  canEdit = true,
  canCreate = true,
}: AddObstetricHistoryDrawerProps) {
  const { t } = useTranslation([obstetricHistoryNamespace]);
  const store = useObstetricHistoryStore();
  const [showCancelWarning, setShowCancelWarning] = useState(false);
  const [isRiskSummaryOpen, setIsRiskSummaryOpen] = useState(true);
  const [complicationSearchQuery, setComplicationSearchQuery] = useState("");
  const prevOpenRef = useRef(open);

  // Check if user has permission to edit/create
  const hasPermission = isEditing ? canEdit : canCreate;
  const isReadonly = !hasPermission;

  const riskColumns: TableWithFormColumn<string>[] = useMemo(() => [
    {
      id: "complication",
      header: t("drawer.complication"),
      width: "33.3%",
      cellRender: (risk) => (
        <div className="text-xs font-semibold text-destructive truncate pr-1" title={risk}>
          {risk}
        </div>
      ),
    },
    {
      id: "isRisk",
      header: t("drawer.mark_as_risk"),
      width: "16.6%",
      cellRender: (risk) => (
        <Observer>
          {() => {
            const riskField = store.getRiskField(risk);
            const isMarked = riskField.marked.value === "Yes";
            return (
              <button
                type="button"
                onClick={() => !isReadonly && riskField.marked.set(isMarked ? "No" : "Yes")}
                disabled={isReadonly}
                className={`px-2 py-0.5 text-[9px] font-bold border transition-all min-w-[38px] rounded-none ${isReadonly ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'} ${isMarked ? 'bg-green-100 text-green-700 border-green-300' : 'bg-gray-100 text-gray-500 border-gray-200'}`}
              >
                {isMarked ? t("drawer.yes") : t("drawer.no")}
              </button>
            );
          }}
        </Observer>
      ),
    },
    {
      id: "management",
      header: t("fields.planofmangement.label"),
      width: "41.6%",
      cellRender: (risk) => (
        <TextareaFormField
          rows={1}
          maxLength={100}
          id={`management-${risk}`}
          field={store.getRiskField(risk).management}
          label="" className="text-xs py-1"
          disabled={isReadonly} />
      ),
    },
    {
      id: "actions",
      header: t("actions.delete").substring(0, 3).toUpperCase(),
      width: "8.5%",
      headerRenderFn: () => <div className="text-center font-bold text-[10px]">{t("actions.delete").toUpperCase()}</div>,
      cellRender: (risk) => (
        <div className="flex justify-center">
          <TooltipView
            trigger={
              <button
                type="button"
                onClick={() => !isReadonly && store.removeRisk(risk)}
                disabled={isReadonly}
                className={`p-0.5 transition-colors rounded-none ${isReadonly ? 'cursor-not-allowed opacity-50 text-tertiary' : 'text-tertiary hover:text-destructive cursor-pointer'}`}
              >
                <TrashIcon size={14} />
              </button>
            }
            content={t("actions.delete")}
          />
        </div>
      ),
    },
  ], [t, store, isReadonly]);

  useEffect(() => {
    if (open && !prevOpenRef.current) {
      if (!isEditing) {
        const nextPregnancyNo = store.ObstetricHistory.length + 1;
        store.initializeModalFields(nextPregnancyNo.toString());
      }
      setComplicationSearchQuery("");
      setIsRiskSummaryOpen(true);
    }
    prevOpenRef.current = open;
  }, [open, isEditing, store]);

  const handleSave = async () => {
    try {
      await store.saveModalData();
      onClose();
    } catch (error) {
      logger.error("Failed to add obstetric history:", error);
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
      logger.info("Transcription Data:", data);

      if (data.pregnancyYear && store.modalFields.yearField) {
        const yearMatch = String(data.pregnancyYear).match(/\d{4}/);
        if (yearMatch) {
          const year = parseInt(yearMatch[0]);
          if (!isNaN(year)) {
            store.modalFields.yearField.set(new Date(year, 0, 1));
          }
        }
      }

      if (data.conceptionMethod && store.modalFields.conceptionMethodField) {
        const methodMatch = Array.from(CONCEPTION_METHOD_OPTIONS).find(
          (option) => option.toLowerCase() === data.conceptionMethod.toLowerCase()
        );
        if (methodMatch) {
          store.modalFields.conceptionMethodField.set(methodMatch);
        }
      }

      if (data.numberOfFetus && store.modalFields.numberOfFetusField) {
        store.modalFields.numberOfFetusField.set(data.numberOfFetus);
      }

      if (data.gestationalAge && store.modalFields.gestationalAgeField) {
        store.modalFields.gestationalAgeField.set(normalizeGAForInput(data.gestationalAge));
      }

      if (data.complications && Array.isArray(data.complications)) {
        data.complications.forEach((comp: any) => {
          if (!comp.name) return;

          // Map transcribed complication name to system conditions
          const matchedCondition = store.conditions.find(
            (c) => c.conditionName.toLowerCase().trim() === comp.name.toLowerCase().trim()
          );

          if (matchedCondition) {
            // If matched, add specifically as a system complication
            store.addRisk(matchedCondition.conditionName);
            const riskField = store.getRiskField(matchedCondition.conditionName);
            if (comp.isRisk !== undefined) {
              riskField.marked.set(comp.isRisk ? "Yes" : "No");
            }
            if (comp.management) {
              riskField.management.set(comp.management);
            }
          } else {
            // Not a direct match - populate the "other complications" input field
            // This keeps the logic separate as requested
            if (store.modalFields.riskInputField) {
              store.modalFields.riskInputField.set(comp.name);
            }
          }
        });
      }

      if (data.remarks && store.modalFields.remarksField) {
        store.modalFields.remarksField.set(data.remarks);
      }

      if (data.tearDetails && store.modalFields.tearDetailsField) {
        const tearMatch = Array.from(TEAR_DETAILS_OPTIONS).find(
          (option) => option.toLowerCase() === data.tearDetails.toLowerCase()
        );
        if (tearMatch) {
          store.modalFields.tearDetailsField.set(tearMatch);
        }
      }

      if (data.fetusDetails && Array.isArray(data.fetusDetails)) {
        setTimeout(() => {
          data.fetusDetails.forEach((fetusData: any, index: number) => {
            const fetus = store.fetusDetails[index];
            if (fetus) {
              if (fetusData.outcome) {
                fetus.outcome.set(fetusData.outcome);
              }
              if (fetusData.deliveryMode) {
                let deliveryMatch: string | undefined = Array.from(MODE_OF_DELIVERY_OPTIONS).find(
                  (option) => option.toLowerCase() === fetusData.deliveryMode.toLowerCase()
                );
                if (!deliveryMatch) {
                  deliveryMatch = Array.from(MODE_OF_TERMINATION_OPTIONS).find(
                    (option) => option.toLowerCase() === fetusData.deliveryMode.toLowerCase()
                  );
                }
                if (deliveryMatch) {
                  fetus.deliveryMode.set(deliveryMatch);
                }
              }
              if (fetusData.gender) {
                const genderMatch = Gender.values.find((g: Gender) =>
                  g.value?.toLowerCase() === fetusData.gender?.toLowerCase() ||
                  g.label?.toLowerCase() === fetusData.gender?.toLowerCase()
                );
                fetus.gender.set(genderMatch || null);
              }
              if (fetusData.weight) {
                fetus.weight.set(fetusData.weight);
              }
            }
          });
        }, 100);
      }
    } catch (e) {
      logger.error('Failed to parse obstetric transcription:', e);
      if (store.modalFields.remarksField) {
        store.modalFields.remarksField.set(text);
      }
    }
  };

  return (
    <>
      <Drawer
        direction="right"
        open={open}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            handleCancelClick();
          }
        }}
      >
        <DrawerContent className="!max-w-3xl h-full flex flex-col">

          <QuickDrawerHeader
            title={isEditing ? t("modals.edit.title") : t("modals.add.title")}
            titleExtras={
              <span className="text-tiny text-muted-foreground whitespace-nowrap pt-1">
                {t("hash.stands.for.number")}
              </span>
            }
          >
            {!isReadonly && (
              <RecordButton
                prompt={generateObstetricPrompt(store.conditions.map(c => c.conditionName))}
                onResult={handleTranscriptionResult}
              />
            )}
          </QuickDrawerHeader>

          <Observer>
            {() => (
              <QuickDrawerBody className="p-0 space-y-6">
                <div className="px-4 pt-4 grid grid-cols-12 gap-4">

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
                        disabled={store.modalSaveState.isLoading || isReadonly}
                      />
                    </div>
                  )}

                  {store.modalFields.conceptionMethodField && (
                    <div className="col-span-4">
                      <SelectFormField
                        id="input-conception-method"
                        label={t("fields.conception.label")}
                        placeholder={t("fields.conception.placeholder")}
                        field={store.modalFields.conceptionMethodField}
                        options={Array.from(CONCEPTION_METHOD_OPTIONS)}
                        optionValue={(option: string) => option}
                        optionLabel={(option: string) => option}
                        disabled={store.modalSaveState.isLoading || isReadonly}
                      />
                    </div>
                  )}

                  {store.modalFields.gestationalAgeField && (
                    <div className="col-span-4">
                      <GestationalAgeInput
                        id="input-gestational-age"
                        label={t("fields.gestational_age.label")}
                        field={store.modalFields.gestationalAgeField}
                        disabled={store.modalSaveState.isLoading || isReadonly}
                        readOnly={isReadonly}
                      />
                    </div>
                  )}
                  {store.modalFields.numberOfFetusField && (
                    <div className="col-span-4">
                      <TextFormField
                        id="input-number-of-fetus"
                        label={t("fields.number_of_fetus.label")}
                        // required
                        placeholder={t("fields.number_of_fetus.placeholder")}
                        field={store.modalFields.numberOfFetusField}
                        disabled={store.modalSaveState.isLoading || isReadonly}
                        inputFormatters={[
                          digitsOnlyFormatter(),
                          lengthLimitingFormatter(2)
                        ]}
                      />
                    </div>
                  )}
                  {store.modalFields.tearDetailsField && (
                    <div className="col-span-4">
                      <SelectFormField
                        id="input-tear-details"
                        label={t("fields.tear_details.label")}
                        placeholder={t("fields.tear_details.placeholder")}
                        field={store.modalFields.tearDetailsField}
                        options={Array.from(TEAR_DETAILS_OPTIONS)}
                        optionValue={(option: string) => option}
                        optionLabel={(option: string) => option}
                        disabled={store.modalSaveState.isLoading || isReadonly}
                      />
                    </div>
                  )}

                </div>

                <Observer>
                  {() => {
                    const numberOfFetusField = store.modalFields.numberOfFetusField;
                    const numberOfFetuses = parseInt(numberOfFetusField?.value || "0");
                    const hasValidationError = numberOfFetusField?.errorMessage;

                    if (numberOfFetuses > 0 && !hasValidationError) {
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

                      const canFillRow = (index: number): boolean => {
                        if (index === 0) return true;
                        const currentFetus = store.fetusDetails[index];
                        const hasData = currentFetus && (
                          currentFetus.outcome.value !== null ||
                          currentFetus.deliveryMode.value !== null ||
                          currentFetus.gender.value !== null ||
                          (currentFetus.weight.value !== null && currentFetus.weight.value !== "")
                        );
                        if (hasData) return true;
                        return isFetusRowComplete(index - 1);
                      };


                      return (
                        <div className="w-full">
                          <Accordion type="single" collapsible defaultValue="fetus-details" className="w-full">
                            <AccordionItem value="fetus-details" className="border-0 rounded-none overflow-hidden shadow-sm">
                              <TooltipView
                                trigger={
                                  <AccordionTrigger className="relative px-4 py-2 hover:no-underline bg-[#2D74C4] hover:bg-[#2563a3] text-white transition-colors cursor-pointer [&>div:last-child]:bg-white [&>div:last-child]:rounded-none [&>div:last-child>svg]:text-[#2D74C4]">
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 w-[48px] h-[48px] flex items-center justify-center">
                                      <img src={BabyImg} alt="Baby" className="max-h-full max-w-full scale-x-[-1]" />
                                    </div>
                                    <span className="text-sm font-semibold pl-[52px]">{t("drawer.fetus_details")}</span>
                                  </AccordionTrigger>
                                }
                                content={t("actions.expand_collapse")}
                              />
                              <AccordionContent className="px-0 pb-0 border border-strong border-t-0">
                                <div className="grid grid-cols-12 gap-3 px-3 py-2 bg-background border-b bg-muted/50 border-strong">
                                  <div className="text-xs font-semibold">{t("drawer.hash")}</div>
                                  <div className="col-span-2 text-xs font-semibold">{t("fields.outcome.label")}</div>
                                  <div className="col-span-4 text-xs font-semibold">{t("fields.delivery_mode.label")}</div>
                                  <div className="col-span-2 text-xs font-semibold">{t("fields.baby_gender.label")}</div>
                                  <div className="col-span-3 text-xs font-semibold">{t("fields.baby_weight.label")}</div>
                                </div>

                                <div
                                  className={cn("overflow-y-auto", numberOfFetuses > 4 ? "h-[225px]" : "")}
                                >
                                  <div className={cn("divide-y divide-strong", numberOfFetuses > 3 ? "border-r-2 border-default" : "")}>
                                    {store.fetusDetails.map((fetus, index) => (
                                      <div key={index} className="grid grid-cols-12 gap-3 px-3 py-2 items-center">
                                        <div className="col-span-1">
                                          <div className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold">
                                            {index + 1}
                                          </div>
                                        </div>
                                        <div className="col-span-2">
                                          <SelectFormField
                                            id={`input-fetus-outcome-${index}`}
                                            placeholder={t("fields.outcome.placeholder")}
                                            field={fetus.outcome}
                                            options={Array.from(PREGNANCY_OUTCOME_OPTIONS)}
                                            optionValue={(option: string) => option}
                                            optionLabel={(option: string) => option}
                                            disabled={store.modalSaveState.isLoading || !canFillRow(index)}
                                            label=""
                                          />
                                        </div>
                                        <div className="col-span-4">
                                          <SelectFormField
                                            id={`input-fetus-delivery-mode-${index}`}
                                            placeholder={t("fields.delivery_mode.placeholder")}
                                            field={fetus.deliveryMode}
                                            options={fetus.outcome.value === "Termination" ? Array.from(MODE_OF_TERMINATION_OPTIONS) : Array.from(MODE_OF_DELIVERY_OPTIONS)}
                                            optionValue={(option: string) => option}
                                            optionLabel={(option: string) => option}
                                            disabled={store.modalSaveState.isLoading || !canFillRow(index)}
                                            label=""
                                          />
                                        </div>



                                        <div className="col-span-2">
                                          <SelectFormField
                                            id={`input-fetus-gender-${index}`}
                                            placeholder={t("fields.baby_gender.placeholder")}
                                            field={fetus.gender}
                                            options={Gender.values}
                                            optionValue={(g: Gender) => g.value}
                                            optionLabel={(g: Gender) => g.label}
                                            disabled={store.modalSaveState.isLoading || !canFillRow(index)}
                                            label=""
                                          />
                                        </div>
                                        <div className="col-span-3">
                                          <TextFormField
                                            id={`input-fetus-weight-${index}`}
                                            placeholder={t("fields.baby_weight.placeholder")}
                                            field={fetus.weight}
                                            disabled={store.modalSaveState.isLoading || !canFillRow(index)}
                                            inputFormatters={[digitsOnlyFormatter(), lengthLimitingFormatter(5)]}
                                            label=""
                                          />
                                        </div>
                                      </div>
                                    ))}
                                  </div>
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

                {store.modalFields.risksField && (
                  <div className="w-full">
                    <Accordion type="single" collapsible defaultValue="complications" className="w-full">
                      <AccordionItem value="complications" className="border-0 rounded-none overflow-hidden shadow-sm">
                        <TooltipView
                          trigger={
                            <AccordionTrigger className="relative px-4 py-2 hover:no-underline bg-red-50 hover:bg-red-100 text-red-700 border border-gray-200 transition-colors cursor-pointer [&>div:last-child]:bg-white [&>div:last-child]:rounded-none [&>div:last-child>svg]:text-[#BA4232]">
                              <div className="absolute left-4 top-1/2 -translate-y-1/2 w-[48px] h-[48px] flex items-center justify-center">
                                <div className=" flex items-center justify-center">
                                  <AlertTriangle className="w-4 h-4 " />
                                </div>
                              </div>
                              <span className="text-sm font-semibold pl-[52px]">{t("drawer.previous_pregnancy_complications")}</span>
                            </AccordionTrigger>
                          }
                          content={t("actions.expand_collapse")}
                        />
                        <AccordionContent className="pt-4 pb-1 border-x border-b border-strong space-y-2 overflow-visible">
                          <div className="space-y-4">
                            {store.selectedRisks.some((risk) => store.riskFields.get(risk)?.marked.value === "Yes") && (
                              <div className="px-4">
                                <Accordion
                                  type="single"
                                  collapsible
                                  value={isRiskSummaryOpen ? "risk-summary" : ""}
                                  onValueChange={(value) => setIsRiskSummaryOpen(value === "risk-summary")}
                                >

                                </Accordion>
                              </div>
                            )}

                            <div className="px-4 grid grid-cols-12 gap-4 items-start mb-2">
                              <div className="col-span-12 md:col-span-6">
                                <SearchInput
                                  placeholder={t("drawer.search_complications")}
                                  value={complicationSearchQuery}
                                  onTextChanged={setComplicationSearchQuery}
                                />
                              </div>
                              {store.modalFields.riskInputField && !isReadonly && (
                                <div className="col-span-12 md:col-span-6 flex gap-2 items-start">
                                  <div className="flex-1">
                                    <TextFormField
                                      id="input-risks-other"
                                      label=""
                                      placeholder={t("drawer.add_other_complications")}
                                      field={store.modalFields.riskInputField}
                                      className="gap-0"
                                      maxLength={MAX_70}
                                    />
                                  </div>
                                  <Button
                                    variant="default"
                                    className="shrink-0"
                                    disabled={isReadonly}
                                    onClick={() => {
                                      const field = store.modalFields.riskInputField;
                                      if (!field) return;
                                      field.validate();
                                      const val = field.value;
                                      if (field.errorMessage) {
                                        return;
                                      }
                                      const trimmed = (val ?? "").trim();
                                      if (trimmed) {
                                        if (store.selectedRisks.includes(trimmed)) {
                                          errorToast(t("errors.duplicate_complication"));
                                          return;
                                        }
                                        store.addRisk(trimmed);
                                        field.set("");
                                      }
                                    }}
                                  >
                                    + {t("actions.add")}
                                  </Button>
                                </div>
                              )}
                            </div>

                            {/* Complications List - Card Format like image */}
                            {complicationSearchQuery.trim().length > 0 && (
                              <div className="border border-strong rounded-none max-h-64 overflow-y-auto bg-surface shadow-md divide-y divide-default mb-2">
                                {store.conditions
                                  .filter(c => c.conditionName.toLowerCase().includes(complicationSearchQuery.toLowerCase())).length === 0 ? (
                                  <div className="px-4 py-8 text-center">
                                    <p className="text-sm text-tertiary">{t("drawer.no_complications_found")}</p>
                                  </div>
                                ) : (
                                  store.conditions
                                    .filter(c => c.conditionName.toLowerCase().includes(complicationSearchQuery.toLowerCase()))
                                    .map((condition) => {
                                      const complicationName = condition.conditionName;
                                      const isSelected = store.selectedRisks.includes(complicationName);
                                      const mnemonic = complicationName.substring(0, 3).toUpperCase();
                                      return (
                                        <div
                                          key={condition.conditionId}
                                          onClick={() => {
                                            if (!isSelected && !isReadonly) {
                                              store.addRisk(complicationName);
                                              setComplicationSearchQuery("");
                                            }
                                          }}
                                          className={`px-3 py-1 transition-all flex items-center gap-2 ${isSelected || isReadonly
                                            ? 'bg-primary/10 opacity-60 cursor-not-allowed'
                                            : 'hover:bg-primary/5 cursor-pointer'
                                            }`}
                                        >
                                          <div className="shrink-0 w-12 h-8 bg-primary/10 rounded-none flex items-center justify-center text-[10px] font-bold text-primary border border-primary/20">
                                            {mnemonic}
                                          </div>
                                          <div className="flex-1 min-w-0">
                                            <div className="font-semibold text-sm text-default truncate">{complicationName}</div>
                                          </div>
                                          {isSelected && (
                                            <div className="shrink-0 text-primary">
                                              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                              </svg>
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })
                                )}
                              </div>
                            )}

                            {/* Selected Risks Table - Using Imported TableWithForm */}
                            {store.selectedRisks.length > 0 && (
                              <div className="border-t border-strong mt-1">
                                <TableWithForm
                                  columns={riskColumns}
                                  data={store.selectedRisks}
                                  compact={true}
                                  maxHeight={store.selectedRisks.length > 4 ? "200px" : undefined}
                                />
                              </div>
                            )}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </div>
                )}



                {store.modalFields.remarksField && (
                  <div className="px-4 pb-4">
                    <TextareaFormField
                      id="input-remarks"
                      label={t("fields.remarks.label")}
                      field={store.modalFields.remarksField}
                      placeholder={t("fields.remarks.placeholder")}
                      rows={3}
                      maxLength={500}
                      showCharacterCount={true}
                      inputFormatters={[lengthLimitingFormatter(500)]}
                    />
                  </div>
                )}

              </QuickDrawerBody>
            )}
          </Observer>

          <QuickDrawerFooter>
            <Button variant="outline" onClick={handleCancelClick} disabled={store.modalSaveState.isLoading}>{t("actions.cancel")}</Button>
            {!isReadonly && (
              <SaveButton
                text={isEditing ? (store.modalSaveState.isLoading ? t("actions.saving") : t("actions.save_changes")) : (store.modalSaveState.isLoading ? t("actions.adding") : t("actions.save"))}
                onClick={handleSave}
                loading={store.modalSaveState.isLoading}
              />
            )}
          </QuickDrawerFooter>
        </DrawerContent>
      </Drawer >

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
