import { useEffect } from "react";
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
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { DateFormField } from "@/ui/components/date-field/date-form-field";
import { RadioGroup } from "@/ui/components/radio/radio-group";
import { RadioField } from "@/ui/components/radio-field";
import { Observer } from "mobx-react-lite";
import { Field, FieldLabel } from "@/ui/components/field/field";
import { MultiSelectFormField } from "@/ui/components/custom-styling -colors-multi-select/multiselctfield";
import { VisitInfoSidebar } from "./visit-info-sidebar";
import { AdminFixedContainer, AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DetailPanelCard } from "@/features/shared/components/card/detail-panel-card";
import { digitsOnlyFormatter } from "@/ui/input-formatters";
import { decimalNumberFormatter } from "@/ui/input-formatters/base-formatters";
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
  PainDuration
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
}


// Inner form component without scroll containers
export function HOPiFormContent() {
  const store = usegyaneStore();
  const { registerForm } = useGlobalTranscriber();

  // Register with global transcriber for voice input
  useEffect(() => {
    const unregister = registerForm({
      id: "gynac-hopi-form",
      name: "Gynac History Form",
      getPrompt: generateFormFillingPrompt,
      handleData: (data: JsonObject) => {
        console.log("[GynacForm] Received transcription data:", data);

        // Fill store fields from transcribed data
        const values = data as unknown as GynacFormFieldValues;

        if (values.visitNumber) store.visitNumber.set(values.visitNumber);
        if (values.visitTime) store.visitTime.set(values.visitTime);
        if (values.consultationMode) store.consultationMode.set(values.consultationMode);
        if (values.seenBy) store.seenBy.set(values.seenBy);
        if (values.complaints) store.complaints.set(values.complaints);
        if (values.menstrualStatus) store.menstrualStatus.set(values.menstrualStatus);
        if (values.menopauseAttainedYear) store.menopauseAttainedYear.set(values.menopauseAttainedYear);
        if (values.lmp) store.lmp.set(new Date(values.lmp));
        if (values.para) store.para.set(values.para);
        if (values.contraception) store.contraception.set(values.contraception);
        if (values.cervicalScreeningDone) store.cervicalScreeningDone.set(values.cervicalScreeningDone);
        if (values.cervicalScreeningType) store.cervicalScreeningType.set(values.cervicalScreeningType);
        if (values.cervicalScreeningLastDate) store.cervicalScreeningLastDate.set(new Date(values.cervicalScreeningLastDate));
        if (values.cervicalScreeningResult) store.cervicalScreeningResult.set(values.cervicalScreeningResult);
        if (values.menstrualPattern) store.menstrualPattern.set(values.menstrualPattern);
        if (values.menarcheAge) store.menarcheAge.set(values.menarcheAge);
        if (values.flow) store.flow.set(values.flow);
        if (values.cycleLength) store.cycleLength.set(values.cycleLength);
        if (values.bleedingDuration) store.bleedingDuration.set(values.bleedingDuration);
        if (values.painWithPeriods) store.painWithPeriods.set(values.painWithPeriods);
        if (values.durationOfPain) store.durationOfPain.set(values.durationOfPain);
        if (values.interMenstrualBleeding) store.interMenstrualBleeding.set(values.interMenstrualBleeding);
        if (values.postCoitalBleeding) store.postCoitalBleeding.set(values.postCoitalBleeding);
        if (values.micturition) store.micturition.set(values.micturition);
        if (values.micturitionComments) store.micturitionComments.set(values.micturitionComments);
        if (values.bowels) store.bowels.set(values.bowels);
        if (values.bowelsComments) store.bowelsComments.set(values.bowelsComments);
        if (values.recentWeightChange) store.recentWeightChange.set(values.recentWeightChange);
        if (values.recentWeightChangeComments) store.recentWeightChangeComments.set(values.recentWeightChangeComments);
      }
    });

    return unregister;
  }, [registerForm, store]);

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
                      field={store.cervicalScreeningLastDate}
                    />
                    <SelectFormField
                      id="input-cervical-screening-result"
                      className="col-span-12 md:col-span-6 xl:col-span-3"
                      label="RESULT"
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
                    <DateFormField
                      id="input-lmp"
                      className="col-span-12 md:col-span-6 xl:col-span-4"
                      label="LMP"
                      field={store.lmp}
                    />
                  )}
                  {showMenopauseYear && (
                    <TextFormField
                      id="input-menopause-year"
                      className="col-span-12 md:col-span-6 xl:col-span-4"
                      label="MENOPAUSE ATTAINED YEAR"
                      field={store.menopauseAttainedYear}
                      placeholder="e.g. 2020"
                    />
                  )}

                  <TextFormField
                    id="input-para"
                    className="col-span-12 md:col-span-6 xl:col-span-4"
                    label="PARA"
                    field={store.para}
                    placeholder="e.g. 2"
                  />

                  <SelectFormField
                    id="input-contraception"
                    className="col-span-12 md:col-span-6 xl:col-span-4"
                    label="CONTRACEPTION"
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
                    type="number"
                    field={store.menarcheAge}
                    placeholder="e.g. 13"
                  />
                  <SelectFormField
                    id="input-flow"
                    className="col-span-12 md:col-span-6 xl:col-span-4"
                    label="FLOW"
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
                    type="number"
                    field={store.cycleLength}
                    placeholder="Days between cycles"
                  />
                  <TextFormField
                    id="input-bleeding-duration"
                    className="col-span-12 md:col-span-6 xl:col-span-4"
                    label="BLEEDING DURATION (DAYS)"
                    type="number"
                    field={store.bleedingDuration}
                    placeholder="Days of bleeding"
                  />
                  <SelectFormField
                    id="input-pain-with-periods"
                    className="col-span-12 md:col-span-6 xl:col-span-4"
                    label="PAIN WITH PERIODS"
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
export function PhysicalExaminationsView() {
  const store = usegyaneStore();

  return (
    <FormCard>
      <FormCardSection>
        <FormSectionHeader>
          <FormSectionTitle>Physical Examinations</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="p-6">
          <div className="grid grid-cols-12 gap-6">
            <TextFormField
              id="input-height"
              className="col-span-12 md:col-span-2"
              label="HEIGHT (CM)"
              field={store.height}
              placeholder="165"
              inputFormatters={[decimalNumberFormatter()]}
            />
            <TextFormField
              id="input-weight"
              className="col-span-12 md:col-span-2"
              label="WEIGHT (KG)"
              field={store.weight}
              inputFormatters={[decimalNumberFormatter()]}
              placeholder="e.g. 60"
            />
            <TextFormField
              id="input-bmi"
              className="col-span-12 md:col-span-2"
              label="BMI"
              field={store.bmi}
              readOnly
              placeholder="-"
              disabled

            />
            <TextFormField
              id="input-pulse"
              className="col-span-12 md:col-span-2"
              label="PULSE (/MIN)"

              field={store.pulse}
              placeholder="e.g. 72"
              inputFormatters={[digitsOnlyFormatter()]}
            />
            <TextFormField
              id="input-bp-systolic"
              className="col-span-12 md:col-span-2"
              label="BP SYSTOLIC (MMHg)"
              field={store.bpSystolic}
              placeholder="120"
              inputFormatters={[digitsOnlyFormatter()]}
            />
            <TextFormField
              id="input-bp-diastolic"
              className="col-span-12 md:col-span-2"
              label="BP DIASTOLIC (MMHg)"
              field={store.bpDiastolic}
              placeholder="80"
              inputFormatters={[digitsOnlyFormatter()]}
            />
          </div>
        </FormSectionContent>
      </FormCardSection>

      <FormSectionSeparator />

      <FormCardSection>
        <FormSectionContent className="p-6">
          <div className="grid grid-cols-12 gap-6">
            <TextFormField
              id="input-pallor"
              className="col-span-12 md:col-span-3"
              label="PALLOR"
              field={store.pallor}
              placeholder=""

            />
            <TextFormField
              id="input-goiter"
              className="col-span-12 md:col-span-3"
              label="THYROID"
              field={store.goiter}
              placeholder=""

            />
            <TextFormField
              id="input-cvs"
              className="col-span-12 md:col-span-3"
              label="CVS"
              field={store.cvs}
              placeholder=""
            />
            <TextFormField
              id="input-breasts"
              className="col-span-12 md:col-span-3"
              label="BREASTS"
              field={store.breasts}
              placeholder=""
            />
          </div>
        </FormSectionContent>
      </FormCardSection>

      <FormSectionSeparator />

      <FormCardSection>
        <FormSectionContent className="p-6">
          <div className="grid grid-cols-12 gap-6">
            <TextFormField
              id="input-rs"
              className="col-span-12 md:col-span-6"
              label="RS (RESPIRATORY SYSTEM)"
              field={store.rs}
              placeholder=""
            />
            <TextFormField
              id="input-pa"
              className="col-span-12 md:col-span-6"
              label="P/A (PER ABDOMEN)"
              field={store.pa}
              placeholder="Abdominal findings..."
            />
          </div>
        </FormSectionContent>
      </FormCardSection>

      <FormSectionSeparator />

      <FormCardSection>
        <FormSectionContent className="p-6">
          <div className="grid grid-cols-12 gap-6">
            <TextFormField
              id="input-ve-vv"
              className="col-span-12 md:col-span-6"
              label="VE: V&V (VAGINA & VULVA)"
              field={store.veVV}
              placeholder=""
            />
            <TextFormField
              id="input-cervix"
              className="col-span-12 md:col-span-6"
              label="CERVIX"
              field={store.cervix}
              placeholder=""
            />
          </div>
        </FormSectionContent>
      </FormCardSection>

      {/* <FormSectionSeparator /> */}

      <FormCardSection>
        <FormSectionContent className="p-6">
          <div className="grid grid-cols-12 gap-6">
            <TextFormField
              id="input-uterus"
              className="col-span-12 md:col-span-6"
              label="UTERUS"
              field={store.uterus}
              placeholder=""
            />
            <TextFormField
              id="input-adnexa"
              className="col-span-12 md:col-span-6"
              label="ADNEXA"
              field={store.adnexa}
              placeholder=""
            />
          </div>
        </FormSectionContent>
      </FormCardSection>
    </FormCard>
  );
}


// Section: Investigations and Prescription
export function InvestigationsView() {
  const store = usegyaneStore();

  return (
    <FormCard>
      <FormCardSection>
        <FormSectionHeader>
          <FormSectionTitle>Investigations</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="p-4">
          <div className="grid grid-cols-12 gap-6">
            <TextareaFormField
              id="input-lab-test"
              className="col-span-12 md:col-span-4"
              label="LAB TEST"
              field={store.labTest}
              placeholder="Enter lab tests ordered"
            />
            <TextareaFormField
              id="input-scans"
              className="col-span-12 md:col-span-4"
              label="SCANS/IMAGING"
              field={store.scans}
              placeholder="Enter scans ordered"
            />
            <TextareaFormField
              id="input-prescriptions"
              className="col-span-12 md:col-span-4"
              label="ADVICE"
              field={store.prescriptions}
              placeholder="Enter advice"
            />
          </div>
        </FormSectionContent>
      </FormCardSection>
    </FormCard>
  );
}

// Section: Follow-up Details
export function FollowUpView() {
  const store = usegyaneStore();

  const followUpOptions = [
    { value: "none", label: "No Follow up required" },
    { value: "days", label: "Days" },
    { value: "weeks", label: "Weeks" },
    { value: "specificDate", label: "Specific Date" }
  ];

  return (
    <FormCard>
      <FormCardSection>
        <FormSectionHeader>
          <FormSectionTitle>Follow-up Details</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="p-6">
          <div className="space-y-6">
            {/* Row 1: Follow-up Option Buttons */}
            <div>
              <div className="text-sm font-semibold  mb-4">FOLLOW-UP OPTION</div>
              <Observer>
                {() => (
                  <div className="flex gap-3 flex-wrap">
                    {followUpOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          store.followUpOption.set(option.value);
                        }}
                        className={`px-4 py-2 rounded border transition-all ${store.followUpOption.value === option.value
                          ? "bg-green-600 text-white border-green-600 font-semibold"
                          : "bg-white  border-gray-300 hover:border-gray-400"
                          }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}
              </Observer>
            </div>

            {/* Row 2: Days/Weeks Input + Follow-up Date Display OR Specific Date */}
            <Observer>
              {() => {
                if (store.followUpOption.value === "days" || store.followUpOption.value === "weeks") {
                  return (
                    <div className="grid grid-cols-12 gap-6">
                      <TextFormField
                        id="input-number-of-days"
                        className="col-span-12 md:col-span-6"
                        label={`NUMBER OF ${store.followUpOption.value === "days" ? "DAYS" : "WEEKS"}`}
                        type="number"
                        field={store.numberOfDays}
                        placeholder={`Enter ${store.followUpOption.value === "days" ? "days" : "weeks"}`}
                      />
                      <Field className="col-span-12 md:col-span-6 gap-1">
                        <FieldLabel htmlFor="follow-up-date-display">FOLLOW-UP DATE</FieldLabel>
                        <Observer>
                          {() => {
                            const followUpDate = store.followUpDate.value;
                            const dateStr = followUpDate
                              ? formatDate(followUpDate)
                              : "-";
                            return (
                              <div className="block w-full rounded-md border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800 font-medium min-h-[2.5rem] flex items-center">
                                {dateStr}
                              </div>
                            );
                          }}
                        </Observer>
                      </Field>
                    </div>
                  );
                } else if (store.followUpOption.value === "specificDate") {
                  return (
                    <div className="grid grid-cols-12 gap-6">
                      <DateFormField
                        id="input-follow-up-date"
                        className="col-span-12 md:col-span-6"
                        label="FOLLOW-UP DATE"
                        field={store.followUpDate}
                        placeholder="Select date"
                      />
                    </div>
                  );
                }
                return null;
              }}
            </Observer>

            {/* Row 3: Instructions for Next Visit */}
            <Observer>
              {() => {
                if (store.followUpOption.value !== "none") {
                  return (
                    <TextareaFormField
                      id="input-instructions-next-visit"
                      className="col-span-12"
                      label="INSTRUCTIONS FOR NEXT VISIT"
                      field={store.instructionsForNextVisit}
                      placeholder="Any special instructions for the next visit..."
                    />
                  );
                }
                return null;
              }}
            </Observer>


          </div>
        </FormSectionContent>
      </FormCardSection>
    </FormCard>
  );
}
