import React, { useEffect } from "react";
import dayjs from "dayjs";
import { usegyaneStore } from "./context";
import { useGlobalTranscriber } from "@/features/transcribe";
import type { JsonObject } from "@/core/types/json";
import { formatDate } from "@/core/utils/date-fmt";
import {
  FormCard,
  FormCardSection,
  FormSectionHeader,
  FormSectionTitle,
  FormSectionContent,
  FormSectionSeparator
} from "@/features/shared/components/card/form-card";
import { type TranscribeResult } from "@/features/transcribe";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { RadioGroup } from "@/ui/components/radio/radio-group";
import { RadioField } from "@/ui/components/radio-field";
import { Observer } from "mobx-react-lite";
import { Field, FieldLabel, FieldReqMark, FieldError } from "@/ui/components/field/field";
import type { FieldState } from "@/ui/forms/field-state";
import { MultiSelectFormField } from "@/ui/components/custom-styling -colors-multi-select/multiselctfield";
import { VisitInfoSidebar } from "./visit-info-sidebar";
import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DetailPanelCard } from "@/features/shared/components/card/detail-panel-card";
import { digitsOnlyFormatter } from "@/ui/input-formatters";
import { alphanumericFormatter } from "@/ui/input-formatters/base-formatters";
import { Calendar, X } from "lucide-react";
import { InputGroup, InputGroupButton, InputGroupInput } from "@/ui/components/input-group";
import {
  YesNo,
  ConsultationMode,
  Contraception,
  MenstrualStatus,
  MenstrualPattern,
  MenstrualFlow,
  MicturitionStatus,
  BowelsStatus,
  RecentWeightChange,
  CervicalScreeningType,
  CervicalScreeningResult,
  PainDuration,
  FollowUpOption
} from "@/domain/common/models/gyanerecord";


// Voice-to-Form: Generate prompt with form schema for AI transcription
export function generateFormFillingPrompt(): string {
  return `You are a medical transcription assistant. Listen to the doctor's dictation and extract structured data to fill a gynecology patient form.

Return ONLY a valid JSON object with the fields that were mentioned. Do not include fields that were not mentioned.

Available form fields and their valid values:

**Visit Details:**
- visitNumber: string (e.g., "1", "2")
- visitTime: string in HH:MM format
- consultationMode: one of ["In-person", "Online"]
- seenBy: string (doctor's name)

**Present Complaint:**
- complaints: string (free text description)

**Physical Examination:**
- height: string (in cm)
- weight: string (in kg)
- pulse: string (/min)
- bpSystolic: string
- bpDiastolic: string
- pallor: string
- goiter: string (Thyroid)
- cvs: string
- breasts: string
- rs: string (Respiratory System)
- pa: string (Per Abdomen)
- veVV: string (Vagina & Vulva)
- cervix: string
- uterus: string
- adnexa: string

**Menstrual Status:**
- menstrualStatus: one of [${MenstrualStatus.values.map(o => `"${o.value}"`).join(', ')}]
- menopauseAttainedYear: string (year when menopause was attained, e.g., "2020")

**Obstetric History:**
- lmp: date string in YYYY-MM-DD format (Last Menstrual Period)
- para: string (e.g., "2", "G2P1")
- contraception: one of [${Contraception.values.map(o => `"${o.value}"`).join(', ')}]

**Cervical Screening:**
- cervicalScreeningDone: one of ["yes", "no"]
- cervicalScreeningType: one of ["Pap smear", "HPV"]
- cervicalScreeningLastDate: date string in YYYY-MM-DD format
- cervicalScreeningResult: one of ["Normal", "Abnormal"]

**Menstrual Pattern:**
- menstrualPattern: one of [${MenstrualPattern.values.map(o => `"${o.value}"`).join(', ')}]
- menarcheAge: string (age number)
- flow: one of [${MenstrualFlow.values.map(o => `"${o.value}"`).join(', ')}]
- cycleLength: string (days number)
- bleedingDuration: string (days number)
- painWithPeriods: one of ["yes", "no"]
- durationOfPain: array of strings from ["Before periods", "During periods", "After periods", "Throughout the cycle"]
- interMenstrualBleeding: one of ["yes", "no"]
- postCoitalBleeding: one of ["yes", "no"]

**Other Details:**
- micturition: one of [${MicturitionStatus.values.map(o => `"${o.value}"`).join(', ')}]
- micturitionComments: string
- bowels: one of [${BowelsStatus.values.map(o => `"${o.value}"`).join(', ')}]
- bowelsComments: string
- recentWeightChange: one of [${RecentWeightChange.values.map(o => `"${o.value}"`).join(', ')}]
- recentWeightChangeComments: string

**Investigations:**
- labTest: string (lab tests ordered)
- scans: string (scans or imaging ordered)
- advice: string (advice or summary)

**Follow-up Details:**
- followUpOption: one of [${FollowUpOption.values.map(o => `"${o.value}"`).join(', ')}]
- numberOfDays: string (number of days/weeks)
- followUpDate: date string in YYYY-MM-DD format
- instructionsForNextVisit: string

Example response:
{"complaints": "Patient presents with irregular periods for 3 months", "menstrualPattern": "irregular", "flow": "heavy", "painWithPeriods": "moderate"}

IMPORTANT: Return ONLY the JSON object, no other text.`;
}

// Exported interface for voice transcription field values
export interface GynacFormFieldValues {
  visitNumber?: string;
  visitTime?: string;
  consultationMode?: string;
  seenBy?: string;
  complaints?: string;
  menstrualStatus?: string;
  menopauseAttainedYear?: string;
  lmp?: string;
  para?: string;
  contraception?: string;
  cervicalScreeningDone?: string;
  cervicalScreeningType?: string;
  cervicalScreeningLastDate?: string;
  cervicalScreeningResult?: string;
  menstrualPattern?: string;
  menarcheAge?: string;
  flow?: string;
  cycleLength?: string;
  bleedingDuration?: string;
  painWithPeriods?: string;
  durationOfPain?: string[];
  interMenstrualBleeding?: string;
  postCoitalBleeding?: string;
  micturition?: string;
  micturitionComments?: string;
  bowels?: string;
  bowelsComments?: string;
  recentWeightChange?: string;
  recentWeightChangeComments?: string;
  height?: string;
  weight?: string;
  pulse?: string;
  bpSystolic?: string;
  bpDiastolic?: string;
  pallor?: string;
  goiter?: string;
  cvs?: string;
  breasts?: string;
  rs?: string;
  pa?: string;
  veVV?: string;
  cervix?: string;
  uterus?: string;
  adnexa?: string;
  labTest?: string;
  scans?: string;
  advice?: string;
  followUpOption?: string;
  numberOfDays?: string;
  followUpDate?: string;
  instructionsForNextVisit?: string;
}


// ─────────────────────────────────────────────────────────────────────────────
// Shared Logic: Apply Transcribed Data to Store
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Applies structured transcription data to the Gynac store.
 * Use this in both useGynacTranscription (global) and local handlers.
 */
export function applyGynacTranscribedData(store: any, data: GynacFormFieldValues) {
  if (data.visitNumber) store.visitNumber.set(data.visitNumber);
  if (data.visitTime) store.visitTime.set(data.visitTime);
  if (data.consultationMode) store.consultationMode.set(data.consultationMode);
  if (data.seenBy) store.seenBy.set(data.seenBy);
  if (data.complaints) {
    const current = store.complaints.value || "";
    store.complaints.set(current + (current ? "\n\n" : "") + data.complaints);
  }
  if (data.menstrualStatus) store.menstrualStatus.set(data.menstrualStatus);
  if (data.menopauseAttainedYear) store.menopauseAttainedYear.set(data.menopauseAttainedYear);
  if (data.lmp) {
    const lmpDate = dayjs(data.lmp);
    if (lmpDate.isValid()) {
      store.lmp.set(lmpDate.format("DD-MM-YYYY"));
    } else {
      store.lmp.set(data.lmp);
    }
  }
  if (data.para) store.para.set(data.para);
  if (data.contraception) store.contraception.set(data.contraception);
  if (data.cervicalScreeningDone) store.cervicalScreeningDone.set(data.cervicalScreeningDone);
  if (data.cervicalScreeningType) store.cervicalScreeningType.set(data.cervicalScreeningType);
  if (data.cervicalScreeningLastDate) {
    const screeningDate = dayjs(data.cervicalScreeningLastDate);
    if (screeningDate.isValid()) {
      store.cervicalScreeningLastDate.set(screeningDate.toDate());
    } else {
      store.cervicalScreeningLastDate.set(new Date(data.cervicalScreeningLastDate));
    }
  }
  if (data.cervicalScreeningResult) store.cervicalScreeningResult.set(data.cervicalScreeningResult);
  if (data.menstrualPattern) store.menstrualPattern.set(data.menstrualPattern);
  if (data.menarcheAge) store.menarcheAge.set(data.menarcheAge);
  if (data.flow) store.flow.set(data.flow);
  if (data.cycleLength) store.cycleLength.set(data.cycleLength);
  if (data.bleedingDuration) store.bleedingDuration.set(data.bleedingDuration);
  if (data.painWithPeriods) store.painWithPeriods.set(data.painWithPeriods);
  if (data.durationOfPain) store.durationOfPain.set(data.durationOfPain);
  if (data.interMenstrualBleeding) store.interMenstrualBleeding.set(data.interMenstrualBleeding);
  if (data.postCoitalBleeding) store.postCoitalBleeding.set(data.postCoitalBleeding);
  if (data.micturition) store.micturition.set(data.micturition);
  if (data.micturitionComments) store.micturitionComments.set(data.micturitionComments);
  if (data.bowels) store.bowels.set(data.bowels);
  if (data.bowelsComments) store.bowelsComments.set(data.bowelsComments);
  if (data.recentWeightChange) store.recentWeightChange.set(data.recentWeightChange);
  if (data.recentWeightChangeComments) store.recentWeightChangeComments.set(data.recentWeightChangeComments);

  // Physical Examination
  if (data.height) store.height.set(data.height);
  if (data.weight) store.weight.set(data.weight);
  if (data.pulse) store.pulse.set(data.pulse);
  if (data.bpSystolic) store.bpSystolic.set(data.bpSystolic);
  if (data.bpDiastolic) store.bpDiastolic.set(data.bpDiastolic);
  if (data.pallor) store.pallor.set(data.pallor);
  if (data.goiter) store.goiter.set(data.goiter);
  if (data.cvs) store.cvs.set(data.cvs);
  if (data.breasts) store.breasts.set(data.breasts);
  if (data.rs) store.rs.set(data.rs);
  if (data.pa) store.pa.set(data.pa);
  if (data.veVV) store.veVV.set(data.veVV);
  if (data.cervix) store.cervix.set(data.cervix);
  if (data.uterus) store.uterus.set(data.uterus);
  if (data.adnexa) store.adnexa.set(data.adnexa);

  // Investigations
  if (data.labTest) store.labTest.set(data.labTest);
  if (data.scans) store.scans.set(data.scans);
  if (data.advice) store.advice.set(data.advice);

  // Follow-up Details
  if (data.followUpOption) store.followUpOption.set(data.followUpOption);
  if (data.numberOfDays) store.numberOfDays.set(data.numberOfDays);
  if (data.followUpDate) {
    const fuDate = dayjs(data.followUpDate);
    if (fuDate.isValid()) {
      store.followUpDate.set(fuDate.toDate());
    }
  }
  if (data.instructionsForNextVisit) store.instructionsForNextVisit.set(data.instructionsForNextVisit);
}

/**
 * Common handler for RecordButton results in Gynac forms.
 * Handles text cleaning, JSON extraction, and updates the store.
 */
export function handleGynacTranscriptionResult(result: TranscribeResult, store: any) {
  const text = result.data._text?.trim();
  if (!text) return;

  try {
    let jsonStr = text;
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1].trim();
    }

    const data: GynacFormFieldValues = JSON.parse(jsonStr);
    applyGynacTranscribedData(store, data);
    console.log("Form filled from voice:", data);
  } catch (e) {
    console.warn("Could not parse as JSON, adding as complaint:", e);
    const current = store.complaints.value || "";
    store.complaints.set(current + (current ? "\n\n" : "") + text);
  }
}

// Custom hook to handle voice transcription registration
export function useGynacTranscription(store: any) {
  const { registerForm } = useGlobalTranscriber();

  useEffect(() => {
    const unregister = registerForm({
      id: "gynac-hopi-form",
      name: "Gynac History Form",
      getPrompt: generateFormFillingPrompt,
      handleData: (data: JsonObject) => {
        console.log("[GynacForm] Received transcription data:", data);
        applyGynacTranscribedData(store, data as unknown as GynacFormFieldValues);
      }
    });

    return unregister;
  }, [registerForm, store]);
}

// Special field for LMP that allows both date picking and free text
function LMPFormField({ field, label, required }: { field: FieldState<string>, label: string, required?: boolean }) {
  const dateInputRef = React.useRef<HTMLInputElement>(null);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.value) {
      field.set(dayjs(e.target.value).format("DD-MM-YYYY"));
    } else {
      field.set("");
    }
  };

  return (
    <Field className="gap-1 col-span-12 md:col-span-6 xl:col-span-4" >
      <FieldLabel>
        {label}
        {required && <FieldReqMark />}
      </FieldLabel>
      <Observer>
        {() => (
          <div className="relative">
            <InputGroup>
              <InputGroupInput
                placeholder="DD-MM-YYYY or NOV 2026"
                value={field.value}
                onChange={(e) => field.set(e.target.value)}
                onBlur={() => field.touch()}
              />
              {field.value && (
                <InputGroupButton
                  type="button"
                  onClick={() => field.set("")}
                  className="text-tertiary hover:text-destructive"
                >
                  <X className="h-4 w-4" />
                </InputGroupButton>
              )}
              <InputGroupButton
                type="button"
                onClick={() => dateInputRef.current?.showPicker?.()}
              >
                <Calendar className="h-4 w-4" />
              </InputGroupButton>
            </InputGroup>
            {/* Hidden date picker */}
            <input
              ref={dateInputRef}
              type="date"
              className="invisible absolute bottom-0 left-0 h-0 w-0"
              onChange={handleDateChange}
            />
          </div>
        )}
      </Observer>
      <Observer>
        {() => field.errorMessage ? <FieldError errors={[{ message: field.errorMessage }]} /> : null}
      </Observer>
    </Field >
  );
}

// Inner form component without scroll containers
export function HOPiFormContent() {
  const store = usegyaneStore();
  // Transcription logic moved to useGynacTranscription hook logic


  return (
    <FormCard>
      {/* Visit Details Section */}
      <FormCardSection>
        <FormSectionHeader>
          <FormSectionTitle>Visit Details</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="p-6">
          <div className="flex flex-wrap gap-x-6 gap-y-4 items-start">

            <TextFormField
              id="input-visit-number"
              label="VISIT NO"
              required
              className="flex-1 min-w-[200px] gap-1"
              field={store.visitNumber}
              disabled
            />
            <DateFormField
              id="input-visit-date"
              label="VISIT DATE"
              required
              className="flex-1 min-w-[200px] gap-1"
              field={store.visitDate}
              disabled
            />

            <TextFormField
              id="input-visit-time"
              label="VISIT TIME"
              type="time"
              required
              className="flex-1 min-w-[200px] gap-1"
              field={store.visitTime}
              placeholder="HH:MM"
              disabled
            />

            <SelectFormField
              id="input-consultation-mode"
              label="CONSULTATION MODE"
              required
              className="flex-1 min-w-[200px]"
              field={store.consultationMode}
              options={ConsultationMode.getValues()}
              optionValue={(value: string) => value}
              optionLabel={(value: string) => ConsultationMode.getLabel(value)}
            />

            <TextFormField
              id="input-seen-by"
              placeholder="Enter provider name"
              className="flex-1 min-w-[200px]"
              required
              label="SEEN BY"
              field={store.seenBy}
            />
          </div>
        </FormSectionContent>
      </FormCardSection>

      <FormSectionSeparator />

      {/* Present Complaint Section */}
      <FormCardSection>
        <FormSectionContent className="p-6">
          <div className="grid grid-cols-12 gap-6">
            <TextareaFormField
              id="input-complaints"
              className="col-span-12"
              label="PRESENT COMPLAINT"
              field={store.complaints}
              placeholder="Enter complaints..."
            />
          </div>
        </FormSectionContent>
      </FormCardSection>
      {/* Cervical Cancer Screening Section */}
      <FormCardSection>
        <FormSectionHeader>
          <FormSectionTitle>Cervical Cancer Screening</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="p-6">
          <Observer>{() => {
            const isDone = store.cervicalScreeningDone.value === "yes";
            const hasType = !!store.cervicalScreeningType.value;

            return (
              <div className="grid grid-cols-12 gap-6">
                <SelectFormField
                  id="input-cervical-screening-done"
                  className="col-span-12 md:col-span-6 xl:col-span-3"
                  label="SCREENING DONE"
                  field={store.cervicalScreeningDone}
                  options={YesNo.getValues()}
                  optionValue={(value: string) => value}
                  optionLabel={(value: string) => YesNo.getLabel(value)}
                  placeholder="Select..."
                />

                {isDone && (
                  <SelectFormField
                    id="input-cervical-screening-type"
                    className="col-span-12 md:col-span-6 xl:col-span-3"
                    label="TYPE"
                    required
                    field={store.cervicalScreeningType}
                    options={CervicalScreeningType.getValues()}
                    optionValue={(value: string) => value}
                    optionLabel={(value: string) => CervicalScreeningType.getLabel(value)}
                    placeholder="Select type..."
                  />
                )}

                {isDone && hasType && (
                  <>
                    <DateFormField
                      id="input-cervical-screening-date"
                      className="col-span-12 md:col-span-6 xl:col-span-3"
                      label="LAST TEST DATE"
                      required
                      field={store.cervicalScreeningLastDate}
                    />
                    <SelectFormField
                      id="input-cervical-screening-result"
                      className="col-span-12 md:col-span-6 xl:col-span-3"
                      label="RESULT"
                      required
                      field={store.cervicalScreeningResult}
                      options={CervicalScreeningResult.getValues()}
                      optionValue={(value: string) => value}
                      optionLabel={(value: string) => CervicalScreeningResult.getLabel(value)}
                      placeholder="Select result..."
                    />
                  </>
                )}
              </div>
            );
          }}</Observer>
        </FormSectionContent>
      </FormCardSection>
      <FormSectionSeparator />

      <FormCardSection>
        <FormSectionHeader>
          <FormSectionTitle>Menstrual Details</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="p-6">
          <div className="grid grid-cols-12 gap-6">
            <SelectFormField
              id="input-menstrual-status"
              className="col-span-12 md:col-span-6 xl:col-span-4"
              label="MENSTRUAL STATUS"
              field={store.menstrualStatus}
              options={MenstrualStatus.getValues()}
              optionValue={(value: string) => value}
              optionLabel={(value: string) => MenstrualStatus.getLabel(value)}
              placeholder="Select..."
            />

            <Observer>{() => {
              const menstrualStatus = store.menstrualStatus.value;
              const showLmp = menstrualStatus === "Reproductive";
              const showMenopauseYear = menstrualStatus === "post Menarche";
              const showParaAndContraception = menstrualStatus === "Reproductive" || menstrualStatus === "post Menarche";

              // For Pre-Menarche or no selection, show nothing
              if (!showParaAndContraception) {
                return null;
              }

              return (
                <>
                  {showLmp && (
                    <LMPFormField
                      label="LMP"
                      required
                      field={store.lmp}
                    />
                  )}
                  {showMenopauseYear && (
                    <TextFormField
                      id="input-menopause-year"
                      className="col-span-12 md:col-span-6 xl:col-span-4"
                      label="MENOPAUSE ATTAINED YEAR"
                      required
                      field={store.menopauseAttainedYear}
                      placeholder="e.g. 2020"
                    />
                  )}

                  <TextFormField
                    id="input-para"
                    inputFormatters={[alphanumericFormatter()]}
                    className="col-span-12 md:col-span-6 xl:col-span-4"
                    label="PARA"
                    required
                    field={store.para}
                    placeholder="e.g. 2"
                  />

                  <SelectFormField
                    id="input-contraception"
                    className="col-span-12 md:col-span-6 xl:col-span-4"
                    label="CONTRACEPTION"
                    required
                    field={store.contraception}
                    options={Contraception.getValues()}
                    optionValue={(value: string) => value}
                    optionLabel={(value: string) => Contraception.getLabel(value)}
                    placeholder="Select..."
                  />
                </>
              );
            }}</Observer>

            <Observer>{() => {
              // Show menstrual pattern fields only for Reproductive and post Menarche
              // Hide when Pre-Menarche or nothing is selected
              const menstrualStatus = store.menstrualStatus.value;
              const showMenstrualDetails = menstrualStatus === "Reproductive" || menstrualStatus === "post Menarche";

              if (!showMenstrualDetails) {
                return null;
              }

              return (
                <>
                  <SelectFormField
                    id="input-menstrual-pattern"
                    className="col-span-12 md:col-span-6 xl:col-span-4"
                    label="MENSTRUAL PATTERN"
                    required
                    field={store.menstrualPattern}
                    options={MenstrualPattern.getValues()}
                    optionValue={(value: string) => value}
                    optionLabel={(value: string) => MenstrualPattern.getLabel(value)}
                    placeholder="Select pattern..."
                  />
                  <TextFormField
                    id="input-menarche-age"
                    className="col-span-12 md:col-span-6 xl:col-span-4"
                    label="MENARCHE (AGE)"
                    required
                    field={store.menarcheAge}
                    placeholder="e.g. 13"
                    inputFormatters={[digitsOnlyFormatter()]}
                  />
                  <SelectFormField
                    id="input-flow"
                    className="col-span-12 md:col-span-6 xl:col-span-4"
                    label="FLOW"
                    required
                    field={store.flow}
                    options={MenstrualFlow.getValues()}
                    optionValue={(value: string) => value}
                    optionLabel={(value: string) => MenstrualFlow.getLabel(value)}
                    placeholder="Select..."
                  />
                  <TextFormField
                    id="input-cycle-length"
                    className="col-span-12 md:col-span-6 xl:col-span-4"
                    label="CYCLE LENGTH (DAYS)"
                    required
                    inputFormatters={[digitsOnlyFormatter()]}
                    field={store.cycleLength}
                    placeholder="Days between cycles"
                  />
                  <TextFormField
                    id="input-bleeding-duration"
                    className="col-span-12 md:col-span-6 xl:col-span-4"
                    label="BLEEDING DURATION (DAYS)"
                    required
                    inputFormatters={[digitsOnlyFormatter()]}
                    field={store.bleedingDuration}
                    placeholder="Days of bleeding"
                  />
                  <SelectFormField
                    id="input-pain-with-periods"
                    className="col-span-12 md:col-span-6 xl:col-span-4"
                    label="PAIN WITH PERIODS"
                    required
                    field={store.painWithPeriods}
                    options={YesNo.getValues()}
                    optionValue={(value: string) => value}
                    optionLabel={(value: string) => YesNo.getLabel(value)}
                    placeholder="Select..."
                  />
                  <Observer>
                    {() => {
                      if (store.painWithPeriods.value !== "yes") {
                        return null
                      }

                      return (
                        <MultiSelectFormField
                          id="input-duration-of-pain"
                          className="col-span-12 md:col-span-6 xl:col-span-4"
                          label="DURATION OF PAIN"
                          field={store.durationOfPain}
                          options={PainDuration.getValues()}
                          placeholder="Select day..."
                        />
                      )
                    }}
                  </Observer>
                </>
              );
            }}</Observer>
          </div>
        </FormSectionContent>
      </FormCardSection>

      {/* Inter-menstrual Spotting/Bleeding & Post Coital Bleeding Section */}
      <Observer>{() => {
        // Show bleeding section only for Reproductive and post Menarche
        // Hide when Pre-Menarche or nothing is selected
        const menstrualStatus = store.menstrualStatus.value;
        const showBleedingSection = menstrualStatus === "Reproductive" || menstrualStatus === "post Menarche";

        if (!showBleedingSection) {
          return null;
        }

        return (
          <FormCardSection>
            <FormSectionContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:divide-x divide-gray-200">
                {/* Inter-menstrual Spotting/Bleeding */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                  <div className="text-sm font-medium">INTER-MENSTRUAL SPOTTING/BLEEDING</div>
                  <Observer>
                    {() => (
                      <RadioGroup
                        value={store.interMenstrualBleeding.value || ""}
                        onValueChange={(value) => {
                          store.interMenstrualBleeding.set(value);
                        }}
                        className="flex flex-row gap-3"
                      >
                        <RadioField value="yes" label="Yes" id="inter-bleeding-yes" />
                        <RadioField value="no" label="No" id="inter-bleeding-no" />
                      </RadioGroup>
                    )}
                  </Observer>
                </div>

                {/* Post Coital Bleeding */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 md:pl-4">
                  <div className="text-sm font-medium">POST COITAL BLEEDING (PCB)</div>
                  <Observer>
                    {() => (
                      <RadioGroup
                        value={store.postCoitalBleeding.value || ""}
                        onValueChange={(value) => {
                          store.postCoitalBleeding.set(value);
                        }}
                        className="flex flex-row gap-3"
                      >
                        <RadioField value="yes" label="Yes" id="post-coital-bleeding-yes" />
                        <RadioField value="no" label="No" id="post-coital-bleeding-no" />
                      </RadioGroup>
                    )}
                  </Observer>
                </div>
              </div>
            </FormSectionContent>
          </FormCardSection>
        );
      }}</Observer>

      <FormSectionSeparator />

      {/* Micturition, Bowels & Weight Changes*/}
      <FormCardSection>
        <FormSectionHeader>
          <FormSectionTitle>Other Details</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="p-6">
          <div className="grid grid-cols-12 gap-6">
            <SelectFormField
              id="input-micturition"
              className="col-span-12 md:col-span-6 xl:col-span-4"
              label="MICTURITION"
              field={store.micturition}
              options={MicturitionStatus.getValues()}
              optionValue={(value: string) => value}
              optionLabel={(value: string) => MicturitionStatus.getLabel(value)}
              placeholder="Select..."
            />
            <SelectFormField
              id="input-bowels"
              className="col-span-12 md:col-span-6 xl:col-span-4"
              label="BOWELS"
              field={store.bowels}
              options={BowelsStatus.getValues()}
              optionValue={(value: string) => value}
              optionLabel={(value: string) => BowelsStatus.getLabel(value)}
              placeholder="Select..."
            />
            <SelectFormField
              id="input-recent-weight-change"
              label="RECENT WEIGHT CHANGE"
              field={store.recentWeightChange}
              className="col-span-12 md:col-span-6 xl:col-span-4"
              options={RecentWeightChange.getValues()}
              optionValue={(value: string) => value}
              optionLabel={(value: string) => RecentWeightChange.getLabel(value)}
              placeholder="Select..."
            />
            <TextareaFormField
              id="input-micturition-comments"
              className="col-span-12 md:col-span-6 xl:col-span-4"
              label="MICTURITION COMMENTS"
              field={store.micturitionComments}
              placeholder="Additional comments..."
              rows={3}
            />

            <TextareaFormField
              id="input-bowels-comments"
              className="col-span-12 md:col-span-6 xl:col-span-4"
              label="BOWELS COMMENTS"
              field={store.bowelsComments}
              placeholder="Additional comments..."
              rows={3}
            />

            <TextareaFormField
              id="v-wcc"
              className="col-span-12 md:col-span-6 xl:col-span-4"
              label="WEIGHT CHANGE COMMENTS"
              field={store.recentWeightChangeComments as any}
              placeholder="Enter details..."
              rows={3}
            />
          </div>
        </FormSectionContent>
      </FormCardSection>
    </FormCard>
  );
}


// Original component with scroll containers (for backward compatibility)
export function HOPiFormView() {
  return (
    <AdminFixedContainer className="p-6">
      <div className="flex h-full gap-4">

        <AdminScrollableContainer>
          <DetailPanelCard>
            <HOPiFormContent />
          </DetailPanelCard>
        </AdminScrollableContainer>
        {/* Right Sidebar */}
        <div className="h-full flex-shrink-0 overflow-hidden">
          <VisitInfoSidebar store={usegyaneStore()} />
        </div>
      </div>
    </AdminFixedContainer>
  );
}
export function VisitDetailsView() {
  return (

    <HOPiFormContent />


  );
}

export function PresentingComplaintsView() {
  return null; // Now part of HOPiFormView
}

export function ObstetricHistoryView() {
  return null; // Now part of HOPiFormView
}

export function MicturitionView() {
  return null; // Now part of HOPiFormView
}

export function BowelsView() {
  return null; // Now part of HOPiFormView
}

export function ClinicalAssessmentView() {
  return null; // Now part of HOPiFormView
}


// Section: Physical Examinations (kept for Examination tab)

