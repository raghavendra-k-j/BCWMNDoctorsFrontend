import { useAncAddStore } from "./context";
import {
  FormCard,
  FormCardSection,
  FormSectionHeader,
  FormSectionTitle,
  FormSectionContent,
  FormSectionSeparator
} from "@/features/shared/components/card/form-card";
import { TextField } from "@/ui/components/text-field";
import { TextAreaField } from "@/ui/components/textarea-field/textarea-field";
import { SelectField } from "@/ui/components/select-field";
import { DateField } from "@/ui/components/date-field";
import { RadioGroup, RadioGroupItem } from "@/ui/components/radio/radio-group";
import { RadioField } from "@/ui/components/radio-field";
import { Observer } from "mobx-react-lite";

// Dropdown options
const yesNoOptions = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" }
];

const contraceptionOptions = [
  { value: "none", label: "None" },
  { value: "pill", label: "Oral Contraceptive Pill" },
  { value: "iud", label: "IUD" },
  { value: "implant", label: "Implant" },
  { value: "injection", label: "Injection" },
  { value: "other", label: "Other" }
];

const menstrualPatternOptions = [
  { value: "regular", label: "Regular" },
  { value: "irregular", label: "Irregular" },
  { value: "amenorrhea", label: "Amenorrhea" }
];

const flowOptions = [
  { value: "light", label: "Light" },
  { value: "moderate", label: "Moderate" },
  { value: "heavy", label: "Heavy" },
  { value: "variable", label: "Variable" }
];

const painOptions = [
  { value: "none", label: "None" },
  { value: "mild", label: "Mild" },
  { value: "moderate", label: "Moderate" },
  { value: "severe", label: "Severe" }
];

const micturitionOptions = [
  { value: "normal", label: "Normal" },
  { value: "frequency", label: "Frequency" },
  { value: "urgency", label: "Urgency" },
  { value: "dysuria", label: "Dysuria" },
  { value: "incontinence", label: "Incontinence" }
];

const bowelsOptions = [
  { value: "normal", label: "Normal" },
  { value: "constipation", label: "Constipation" },
  { value: "diarrhea", label: "Diarrhea" },
  { value: "irregular", label: "Irregular" }
];

const papSmearResultOptions = [
  { value: "normal", label: "Normal" },
  { value: "abnormal", label: "Abnormal" },
  { value: "inadequate", label: "Inadequate" },
  { value: "pending", label: "Pending" }
];

const hpvResultOptions = [
  { value: "negative", label: "Negative" },
  { value: "positive", label: "Positive" },
  { value: "pending", label: "Pending" }
];

// Combined HOPi Form - All sections in one FormCard
export function HOPiFormView() {
  const store = useAncAddStore();

  return (
    <FormCard>
      {/* Visit Details Section */}
      <FormCardSection>
        <FormSectionContent className="p-6">
          <div className="grid grid-cols-12 gap-6">
            <TextField
              id="input-visit-number"
              label="VISIT NUMBER"
              required
              className="col-span-12 md:col-span-3"
              field={store.visitNumber}
              placeholder="Enter visit number"
            />

            <DateField
              id="input-visit-date"
              label="VISIT DATE"
              required
              className="col-span-12 md:col-span-3"
              field={store.visitDate}
            />

            <TextField
              id="input-visit-time"
              label="VISIT TIME"
              type="time"
              className="col-span-12 md:col-span-3"
              field={store.visitTime}
              placeholder="HH:MM"
            />

            <TextField
              id="input-seen-by"
              placeholder="Enter provider name"
              className="col-span-12 md:col-span-3"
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
            <TextAreaField
              className="col-span-12"
              label="PRESENT COMPLAINT"
              field={store.complaints}
              placeholder="Enter complaints..."
            />
          </div>
        </FormSectionContent>
      </FormCardSection>

      <FormSectionSeparator />

      {/* LMP & Contraception Section */}
      <FormCardSection>
        <FormSectionContent className="p-6">
          <div className="grid grid-cols-12 gap-6">
            <DateField
              className="col-span-12 md:col-span-4"
              label="LMP"
              field={store.lmp}
            />
            <TextField
              className="col-span-12 md:col-span-4"
              label="PARA"
              field={store.para}
              placeholder="e.g. 2"
            />
            <SelectField
              className="col-span-12 md:col-span-4"
              label="CONTRACEPTION"
              field={store.contraception}
              options={contraceptionOptions}
              optionValueGetter={(opt) => opt.value}
              optionLabelGetter={(opt) => opt.label}
              valueGetter={(val) => val || ""}
              valueSetter={(val) => val || ""}
              placeholder="Select..."
            />
          </div>
        </FormSectionContent>
      </FormCardSection>

      <FormSectionSeparator />

      {/* Cervical Cancer Screening Section */}
      <FormCardSection>
        <FormSectionHeader>
          <FormSectionTitle>Cervical Cancer Screening</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="p-6">
          <div className="space-y-6">
            {/* Pap Smear Section */}
            <Observer>
              {() => (
                <div className="grid grid-cols-12 gap-6">
                  <SelectField
                    className="col-span-12 md:col-span-4"
                    label="PAP SMEAR DONE"
                    field={store.papSmearDone}
                    options={yesNoOptions}
                    optionValueGetter={(opt) => opt.value}
                    optionLabelGetter={(opt) => opt.label}
                    valueGetter={(val) => val || ""}
                    valueSetter={(val) => val || ""}
                    placeholder="Select..."
                  />
                  {store.papSmearDone.value === "yes" && (
                    <>
                      <DateField
                        className="col-span-12 md:col-span-4"
                        label="LAST PAP SMEAR DATE"
                        field={store.lastPapSmearDate}
                      />
                      <SelectField
                        className="col-span-12 md:col-span-4"
                        label="PAP SMEAR RESULT"
                        field={store.papSmearResult}
                        options={papSmearResultOptions}
                        optionValueGetter={(opt) => opt.value}
                        optionLabelGetter={(opt) => opt.label}
                        valueGetter={(val) => val || ""}
                        valueSetter={(val) => val || ""}
                        placeholder="Select result..."
                      />
                    </>
                  )}
                </div>
              )}
            </Observer>

            {/* HPV Test Section */}
            <Observer>
              {() => (
                <div className="grid grid-cols-12 gap-6">
                  <SelectField
                    className="col-span-12 md:col-span-4"
                    label="HPV TEST DONE"
                    field={store.hpvTestDone}
                    options={yesNoOptions}
                    optionValueGetter={(opt) => opt.value}
                    optionLabelGetter={(opt) => opt.label}
                    valueGetter={(val) => val || ""}
                    valueSetter={(val) => val || ""}
                    placeholder="Select..."
                  />
                  {store.hpvTestDone.value === "yes" && (
                    <>
                      <DateField
                        className="col-span-12 md:col-span-4"
                        label="LAST HPV TEST DATE"
                        field={store.lastHpvTestDate}
                      />
                      <SelectField
                        className="col-span-12 md:col-span-4"
                        label="HPV RESULT"
                        field={store.hpvResult}
                        options={hpvResultOptions}
                        optionValueGetter={(opt) => opt.value}
                        optionLabelGetter={(opt) => opt.label}
                        valueGetter={(val) => val || ""}
                        valueSetter={(val) => val || ""}
                        placeholder="Select result..."
                      />
                    </>
                  )}
                </div>
              )}
            </Observer>
          </div>
        </FormSectionContent>
      </FormCardSection>

      <FormSectionSeparator />

      {/* Menstrual Pattern Section */}
      <FormCardSection>
        <FormSectionContent className="p-6">
          <div className="grid grid-cols-12 gap-6">
            <SelectField
              className="col-span-12 md:col-span-4"
              label="MENSTRUAL PATTERN"
              field={store.menstrualPattern}
              options={menstrualPatternOptions}
              optionValueGetter={(opt) => opt.value}
              optionLabelGetter={(opt) => opt.label}
              valueGetter={(val) => val || ""}
              // valueGetter={(val) => val ?? null}
              valueSetter={(val) => val || ""}
              placeholder="MENSTRUAL PATTERN..."
            />
            <TextField
              className="col-span-12 md:col-span-4"
              label="MENARCHE (AGE)"
              type="number"
              field={store.menarcheAge}
              placeholder="e.g. 13"
            />
            <SelectField
              className="col-span-12 md:col-span-4"
              label="FLOW"
              field={store.flow}
              options={flowOptions}
              optionValueGetter={(opt) => opt.value}
              optionLabelGetter={(opt) => opt.label}
              valueGetter={(val) => val || ""}
              valueSetter={(val) => val || ""}
              placeholder="Select..."
            />
            <TextField
              className="col-span-12 md:col-span-4"
              label="CYCLE LENGTH (DAYS)"
              type="number"
              field={store.cycleLength}
              placeholder="Days between cycles"
            />
            <TextField
              className="col-span-12 md:col-span-4"
              label="BLEEDING DURATION (DAYS)"
              type="number"
              field={store.bleedingDuration}
              placeholder="Days of bleeding"
            />
            <SelectField
              className="col-span-12 md:col-span-4"
              label="PAIN WITH PERIODS"
              field={store.painWithPeriods}
              options={painOptions}
              optionValueGetter={(opt) => opt.value}
              optionLabelGetter={(opt) => opt.label}
              valueGetter={(val) => val || ""}
              valueSetter={(val) => val || ""}
              placeholder="Select..."
            />
          </div>
        </FormSectionContent>
      </FormCardSection>

      <FormSectionSeparator />

      {/* Inter-menstrual Spotting/Bleeding Section */}
      <FormCardSection>
        <FormSectionContent className="p-6">
          <div className="flex items-center gap-6">
            <div className="text-sm font-medium whitespace-nowrap">INTER-MENSTRUAL SPOTTING/BLEEDING</div>
            <Observer>
              {() => (
                <RadioGroup
                  value={store.interMenstrualBleeding.value || ""}
                  onValueChange={(value) => {
                    store.interMenstrualBleeding.set(value);
                  }}
                  className="flex gap-6"
                >
                  <RadioField value="yes" label="Yes" id="inter-bleeding-yes" />
                  <RadioField value="no" label="No" id="inter-bleeding-no" />
                </RadioGroup>
              )}
            </Observer>
          </div>
        </FormSectionContent>
      </FormCardSection>

      <FormSectionSeparator />

      {/* Micturition and Bowels Section */}
      <FormCardSection>
        <FormSectionContent className="p-6">
          <div className="grid grid-cols-12 gap-6">
            <SelectField
              className="col-span-12 md:col-span-6"
              label="MICTURITION"
              field={store.micturition}
              options={micturitionOptions}
              optionValueGetter={(opt) => opt.value}
              optionLabelGetter={(opt) => opt.label}
              valueGetter={(val) => val || ""}
              valueSetter={(val) => val || ""}
              placeholder="Select..."
            />
            <SelectField
              className="col-span-12 md:col-span-6"
              label="BOWELS"
              field={store.bowels}
              options={bowelsOptions}
              optionValueGetter={(opt) => opt.value}
              optionLabelGetter={(opt) => opt.label}
              valueGetter={(val) => val || ""}
              valueSetter={(val) => val || ""}
              placeholder="Select..."
            />
            <TextAreaField
              className="col-span-12 md:col-span-6"
              label="MICTURITION COMMENTS"
              field={store.micturitionComments}
              placeholder="Additional comments..."
            />
            <TextAreaField
              className="col-span-12 md:col-span-6"
              label="BOWELS COMMENTS"
              field={store.bowelsComments}
              placeholder="Additional comments..."
            />
          </div>
        </FormSectionContent>
      </FormCardSection>
    </FormCard>
  );
}

// Legacy exports for backward compatibility - these now return just the section content
export function VisitDetailsView() {
  return <HOPiFormView />;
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
  const store = useAncAddStore();

  return (
    <FormCard>
      <FormCardSection>
        <FormSectionHeader>
          <FormSectionTitle>Physical Examinations</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="p-4">
          <div className="space-y-6">
            <div className="grid grid-cols-12 gap-6">
              <TextField
                className="col-span-12 md:col-span-2"
                label="Height (cm)"
                field={store.height}
                type="number"
                placeholder="e.g., 165"
              />
              <TextField
                className="col-span-12 md:col-span-2"
                label="Weight (KG)"
                field={store.weight}
                type="number"
                placeholder="e.g., 60"
              />
              <TextField
                className="col-span-12 md:col-span-2"
                label="BMI"
                field={store.bmi}
                readOnly
                placeholder="Auto-calculated"
              />
              <TextField
                className="col-span-12 md:col-span-2"
                label="Pallor"
                field={store.pallor}
                placeholder="e.g., Absent"
              />
              <TextField
                className="col-span-12 md:col-span-2"
                label="Goiter"
                field={store.goiter}
                placeholder="e.g., Absent"
              />
              <TextField
                className="col-span-12 md:col-span-2"
                label="Pulse (BPM)"
                type="number"
                field={store.pulse}
                placeholder="e.g., 72"
              />
              <TextField
                className="col-span-12 md:col-span-2"
                label="BP Systolic"
                type="number"
                field={store.bpSystolic}
                placeholder="e.g., 120"
              />
              <TextField
                className="col-span-12 md:col-span-2"
                label="BP Diastolic"
                type="number"
                field={store.bpDiastolic}
                placeholder="e.g., 80"
              />
              <TextField
                className="col-span-12 md:col-span-2"
                label="CVS"
                field={store.cvs}
                placeholder="e.g., Normal"
              />
              <TextField
                className="col-span-12 md:col-span-2"
                label="Breasts"
                field={store.breasts}
                placeholder="e.g., Normal"
              />
              <TextField
                className="col-span-12 md:col-span-2"
                label="RS"
                field={store.rs}
                placeholder="e.g., Clear"
              />
              <TextField
                className="col-span-12 md:col-span-2"
                label="P/A"
                field={store.pa}
                placeholder="e.g., Soft"
              />
              <TextField
                className="col-span-12 md:col-span-2"
                label="VE: V&V"
                field={store.veVV}
                placeholder="e.g., Normal"
              />
              <TextField
                className="col-span-12 md:col-span-2"
                label="Cervix"
                field={store.cervix}
                placeholder="e.g., Closed"
              />
              <TextField
                className="col-span-12 md:col-span-2"
                label="Uterus"
                field={store.uterus}
                placeholder="e.g., Anteverted"
              />
              <TextField
                className="col-span-12 md:col-span-2"
                label="Adnexa"
                field={store.adnexa}
                placeholder="e.g., Normal"
              />
            </div>
          </div>
        </FormSectionContent>
      </FormCardSection>
    </FormCard>
  );
}


// Section: Investigations and Prescription
export function InvestigationsView() {
  const store = useAncAddStore();

  return (
    <FormCard>
      <FormCardSection>
        <FormSectionHeader>
          <FormSectionTitle>Investigations and Prescription</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="p-4">
          <div className="grid grid-cols-12 gap-6">
            <TextAreaField
              className="col-span-12 md:col-span-4"
              label="Lab Test"
              field={store.labTest}
              placeholder="Enter lab tests ordered"
            />
            <TextAreaField
              className="col-span-12 md:col-span-4"
              label="Scans"
              field={store.scans}
              placeholder="Enter scans ordered"
            />
            <TextAreaField
              className="col-span-12 md:col-span-4"
              label="Prescriptions"
              field={store.prescriptions}
              placeholder="Enter prescriptions"
            />
          </div>
        </FormSectionContent>
      </FormCardSection>
    </FormCard>
  );
}

// Section: Follow-up Details
export function FollowUpView() {
  const store = useAncAddStore();

  return (
    <FormCard>
      <FormCardSection>
        <FormSectionHeader>
          <FormSectionTitle>Follow-up Details</FormSectionTitle>
        </FormSectionHeader>
        <FormSectionContent className="p-4">
          <div className="grid grid-cols-12 gap-6">
            <DateField
              className="col-span-12 md:col-span-6"
              label="Follow-up Date"
              field={store.followUpDate}
            />
            <TextField
              className="col-span-12 md:col-span-6"
              label="Amount to be Collected"
              field={store.amountToCollect}
              type="number"
              placeholder="Enter amount"
            />
          </div>
        </FormSectionContent>
      </FormCardSection>
    </FormCard>
  );
}
