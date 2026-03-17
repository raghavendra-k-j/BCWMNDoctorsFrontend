import dayjs from "dayjs";
import { useEffect } from "react";
import type { JsonObject } from "@/core/types/json";
import { useGlobalTranscriber, type TranscribeResult } from "@/features/transcribe";
import {
  MenstrualStatus,
  Contraception,
  MenstrualPattern,
  MenstrualFlow,
  MicturitionStatus,
  BowelsStatus,
  RecentWeightChange,
  FollowUpOption,
  VisitCategory,
  CervicalScreeningType,
  CervicalScreeningResult,
  PainDuration
} from "@/domain/common/models/gyanerecord";
import { type MedicalHistoryDataPayload } from "../../utils/context/gynac-medical-history-context";

// Voice-to-Form: Generate prompt with form schema for AI transcription
export function generateFormFillingPrompt(activeDiagnoses: string[] = [], branchNames: string[] = [], systemDiagnoses: string[] = []): string {
  const diagnosisContext = activeDiagnoses.length > 0
    ? `\n**Existing Active Diagnoses for this patient:**\n${activeDiagnoses.map(name => `- ${name}`).join('\n')}\n`
    : "";

  const systemDiagnosisHint = systemDiagnoses.length > 0
    ? `. Try to match these system names: ${systemDiagnoses.join(", ")}`
    : "";

  const branchContext = branchNames.length > 0
    ? `one of [${branchNames.map(name => `"${name}"`).join(', ')}]`
    : "string (branch name)";

  return `You are a medical transcription assistant. Listen to the doctor's dictation and extract structured data to fill a gynecology patient form.
${diagnosisContext}
Return ONLY a valid JSON object with the fields that were mentioned. 
CRITICAL: 
1. Use "reviewActiveDiagnoses" ONLY for updating the existing diagnoses listed above.
2. Use "newDiagnosesCapture" ONLY for capturing NEW diagnoses from this visit that are NOT in the list above.
Do not include fields that were not mentioned.

Available form fields and their valid values:

**Visit Details:**
- visitNumber: string (e.g., "1", "2")
- visitTime: string in HH:MM format
- consultationMode: one of ["In-Person", "Online"]
- seenBy: string (doctor's name)
- name: string (doctor's name)
- visitCategory: one of [${VisitCategory.getValues().map((v: string) => `"${v}"`).join(', ')}]
- branch: ${branchContext}
**Present Complaint:**
- complaints: string (free text description)
- doctorPrivateNotes: string (private notes not visible to patient)

**Physical Examination:**
- height: string (in cm)
- weight: string (in kg)
- bmi: string (Body Mass Index)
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
- cervicalScreeningDone: one of ["Yes", "No"]
- cervicalScreeningType: one of [${CervicalScreeningType.getValues().map((v: string) => `"${v}"`).join(', ')}]
- cervicalScreeningLastDate: date string in YYYY-MM-DD format
- cervicalScreeningResult: one of [${CervicalScreeningResult.getValues().map((v: string) => `"${v}"`).join(', ')}]

**Menstrual Pattern:**
- menstrualPattern: one of [${MenstrualPattern.values.map(o => `"${o.value}"`).join(', ')}]
- menarcheAge: string (age number)
- flow: one of [${MenstrualFlow.values.map(o => `"${o.value}"`).join(', ')}]
- cycleLength: string (days number)
- bleedingAge: string (days number)
- painWithPeriods: one of ["Yes", "No"]
- durationOfPain: array of strings from [${PainDuration.getValues().map((v: string) => `"${v}"`).join(', ')}]
- interMenstrualBleeding: one of ["yes", "no"]
- postCoitalBleeding: one of ["yes", "no"]

**Other Details:**
- micturition: one of [${MicturitionStatus.values.map(o => `"${o.value}"`).join(', ')}]
- micturitionComments: string
- bowels: one of [${BowelsStatus.values.map(o => `"${o.value}"`).join(', ')}]
- bowelsComments: string
- recentWeightChange: one of [${RecentWeightChange.values.map(o => `"${o.value}"`).join(', ')}]
- recentWeightChangeComments: string

**Active Diagnosis Review:**
- reviewActiveDiagnoses: array of objects to update EXISTING active diagnoses (lookup by diagnosis name). 
  Only use this for diagnoses already present in the "Existing Active Diagnoses" list above.
  - diagnosis: string (MANDATORY: Name of the existing diagnosis to update)
  - action: one of ["Maintain Active", "Resolved", or "Ruled-Out"]
  - newStatus: one of ["CLINICAL", "CONFIRMED"]
  - newPlan: one of ["Medical", "Surgery", "Mirena", "Conservative", "Referral"]
  - newNotes: string (Update Advice/Notes)

**New Diagnoses Capture:**
- newDiagnosesCapture: array of objects with the following fields:
  - diagnosis: string (Diagnosis Search/Name${systemDiagnosisHint})
  - icd: string (ICD Code)
  - status: one of ["CLINICAL", "CONFIRMED"]
  - plan: one of ["Medical", "Surgery", "Mirena", "Conservative", "Referral"]
  - notes: string (Advice/Notes for this diagnosis)

**Investigations:**
- labTest: string (lab tests ordered)
- scans: string (scans or imaging ordered)
- remarks: string (remarks or advice/summary)

**Clinical Assessment:**
- impression: string (clinical impression/diagnosis summary)
- risks: string (identified risks)
- doctorNotes: string (general clinical notes)

**Prescriptions:**
- prescriptions: array of objects with the following fields:
  - medName: string (Name of medicine)
  - dose: string (e.g., "500mg", "1 tab")
  - medIntakeTiming: one of ["Before Meal", "After Meal", "With Meal", "Empty Stomach", "Anytime"]
  - frequency: one of ["1-1-1", "1-0-1", "1-1-0", "0-0-1", "1-0-0", "SOS", "Stat"]
  - duration: string (e.g., "5 days", "1 week")
  - instructions: string (special instructions)

**Medical History:**
- medicalHistory: array of objects to add to patient history:
  - category: one of ["Past History", "Surgical History", "Family History", "Personal History", "Drug Allergies"]
  - name: string (The condition or procedure, e.g., "Appendicectomy")
  - notes: string (Additional details)
  - dateOccurred: string (Approximate date or year)

**Follow-up Details:**
- followUpUnit: one of [${FollowUpOption.values.map(o => `"${o.value}"`).join(', ')}]
- followUpValue: string (number of days/weeks)
- followUpDate: date string in YYYY-MM-DD format
- nextVisitMode: one of ["In-person", "Online"]
- instructionsForNextVisit: string

Example response:
{ "complaints": "Heavy flow", "newDiagnosesCapture": [{"diagnosis": "Fibroids", "status": "CLINICAL", "plan": "Surgery"}], "prescriptions": [{ "medName": "Tranexamic Acid", "dose": "500mg", "frequency": "1-1-1", "duration": "5 days" }] }

IMPORTANT: Return ONLY the JSON object, no other text.`;
}

/**
 * Generate a simplified prompt specifically for capturing new diagnoses in the current encounter.
 */
export function generateNewDiagnosisPrompt(systemDiagnoses: string[] = []): string {
  const systemDiagnosisHint = systemDiagnoses.length > 0
    ? `. Try to match these system names: ${systemDiagnoses.join(", ")}`
    : "";

  return `You are a medical assistant extracting NEW diagnoses capture from a doctor's dictation.
Extract the following fields for each diagnosis mentioned:
- diagnosis: string (Name of the diagnosis${systemDiagnosisHint})
- icd: string (ICD-10 code if mentioned)
- status: one of ["CLINICAL", "CONFIRMED"] (Origin, default to CLINICAL)
- plan: one of ["Medical", "Surgery", "Mirena", "Conservative", "Referral"] (Treatment Plan)
- notes: string (Advice or notes)

Return ONLY a valid JSON object with a "newDiagnosesCapture" array.
Example: {"newDiagnosesCapture": [{"diagnosis": "Fibroids", "status": "CLINICAL", "plan": "Surgery", "notes": "Book for myomectomy"}]}
`;
}

/**
 * Generate a specialized prompt for reviewing existing active diagnoses.
 */
export function generateReviewActiveDiagnosisPrompt(activeDiagnoses: string[] = []): string {
  const diagnosisList = activeDiagnoses.length > 0
    ? activeDiagnoses.map(name => `- ${name}`).join('\n')
    : "No active diagnoses recorded.";

  return `You are a medical assistant reviewing the patient's existing active diagnoses.
Existing Active Diagnoses for this patient:
${diagnosisList}

Extract updates for these EXISTING diagnoses from the doctor's speech.
Fields for each review:
- diagnosis: string (MANDATORY: Name of the existing diagnosis to update)
- action: one of ["Maintain Active", "Resolved", or "Ruled-Out"]
- newStatus: one of ["CLINICAL", "CONFIRMED"]
- newPlan: one of ["Medical", "Surgery", "Mirena", "Conservative", "Referral"]
- newNotes: string (Advice or advice for this diagnosis)

Return ONLY a JSON object with a "reviewActiveDiagnoses" array.
Example: {"reviewActiveDiagnoses": [{"diagnosis": "${activeDiagnoses[0] || 'Diagnosis'}", "action": "Resolved", "newNotes": "Condition cleared"}]}
`;
}

// Exported interface for voice transcription field values
export interface GynacFormFieldValues {
  visitNumber?: string;
  visitTime?: string;
  consultationMode?: string;
  seenBy?: string;
  name?: string;
  visitCategory?: string;
  branch?: string;
  complaints?: string;
  doctorPrivateNotes?: string;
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
  newDiagnosesCapture?: {
    diagnosis: string;
    icd?: string;
    status?: string;
    plan?: string;
    "Treatment/plan"?: string;
    advice?: string;
    notes?: string;
  }[];
  diagnoses?: {
    diagnosis: string;
    icd?: string;
    status?: string;
    plan?: string;
    "Treatment/plan"?: string;
    advice?: string;
    notes?: string;
  }[];
  reviewActiveDiagnoses?: {
    diagnosis: string;
    action?: string;
    newStatus?: string;
    newPlan?: string;
    newNotes?: string;
  }[];
  labTest?: string;
  scans?: string;
  remarks?: string;
  impression?: string;
  risks?: string;
  doctorNotes?: string;
  prescriptions?: {
    medName: string;
    dose?: string;
    medIntakeTiming?: string;
    frequency?: string;
    duration?: string;
    instructions?: string;
  }[];
  medicalHistory?: {
    category: string;
    name: string;
    notes?: string;
    dateOccurred?: string;
  }[];
  followUpUnit?: string;
  followUpValue?: string;
  followUpDate?: string;
  nextVisitMode?: string;
  instructionsForNextVisit?: string;
}

export interface ActiveDiagnosisReviewValues {
  action?: string;
  newStatus?: string;
  newPlan?: string;
  newNotes?: string;
}

export function generateActiveDiagnosisReviewPrompt(diagnosisName: string): string {
  return `You are a medical assistant helping to review an active diagnosis: "${diagnosisName}".
Listen to the doctor's decision and extract:
1. Action: "Maintain Active", "Resolved", or "Ruled-Out".
2. New Origin / Status: "CLINICAL" or "CONFIRMED".
3. New Plan: "Medical", "Surgery", "Mirena", "Conservative", "Referral".
4. New Advice / Notes: Free text.

Return JSON only:
{
  "action": "...",
    "newStatus": "...",
      "newPlan": "...",
        "newNotes": "..."
}
`;
}

export function generateBulkActiveDiagnosisReviewPrompt(diagnosisNames: string[]): string {
  return `You are a medical assistant helping to review multiple active diagnoses:
${diagnosisNames.map(name => `- ${name}`).join('\n')}

Listen to the doctor's decisions and extract reviews for each. 

Return ONLY a JSON object mapping diagnosis names to their review details.
Only include the diagnoses mentioned by the doctor.

Valid values for each detail:
  - action: "Maintain Active", "Resolved", or "Ruled-Out"
    - newStatus: "CLINICAL" or "CONFIRMED"
      - newPlan: "Medical", "Surgery", "Mirena", "Conservative", "Referral"
        - newNotes: string(Free text)

Example response:
{
  "${diagnosisNames[0] || 'Diagnosis Name'}": {
    "action": "Resolved",
      "newStatus": "CONFIRMED",
        "newPlan": "Medical",
          "newNotes": "Patient responded well to treatment"
  }
}
`;
}

/**
 * Applies structured transcription data to an active diagnosis row.
 */
export function applyActiveDiagnosisReviewData(store: any, rowId: string, data: ActiveDiagnosisReviewValues) {
  if (data.action) store.updateActiveDiagnosisRow(rowId, 'action', data.action);
  if (data.newStatus) store.updateActiveDiagnosisRow(rowId, 'newStatus', data.newStatus.toUpperCase() === 'CONFIRMED' ? 'CONFIRMED' : 'CLINICAL');
  if (data.newPlan) store.updateActiveDiagnosisRow(rowId, 'newPlan', data.newPlan);
  if (data.newNotes) store.updateActiveDiagnosisRow(rowId, 'newNotes', data.newNotes);
}

/**
 * Common handler for RecordButton results in Bulk Active Diagnosis Review.
 */
export function handleBulkActiveDiagnosisReviewResult(result: any, store: any) {
  const text = result.data._text?.trim();
  if (!text) return;

  try {
    let jsonStr = text;
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1].trim();
    }

    const data: Record<string, ActiveDiagnosisReviewValues> = JSON.parse(jsonStr);

    // Iterate through all rows in store and apply data if diagnosis name matches
    store.activeDiagnoses.forEach((row: any) => {
      const review = data[row.diagnosis] || data[row.diagnosisName];
      if (review) {
        applyActiveDiagnosisReviewData(store, row.id, review);
      }
    });

    console.log("Bulk active diagnosis review updated from voice:", data);
  } catch (e) {
    console.warn("Could not parse as JSON for bulk review", e);
  }
}

/**
 * Common handler for RecordButton results in Active Diagnosis Review.
 */
export function handleActiveDiagnosisReviewResult(result: any, store: any, rowId: string) {
  const text = result.data._text?.trim();
  if (!text) return;

  try {
    let jsonStr = text;
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1].trim();
    }

    const data: ActiveDiagnosisReviewValues = JSON.parse(jsonStr);
    applyActiveDiagnosisReviewData(store, rowId, data);
    console.log("Active diagnosis review updated from voice:", data);
  } catch (e) {
    console.warn("Could not parse as JSON, adding as notes:", e);
    const row = store.activeDiagnoses.find((r: any) => r.id === rowId);
    if (row) {
      const current = row.newNotes || "";
      store.updateActiveDiagnosisRow(rowId, 'newNotes', current + (current ? " " : "") + text);
    }
  }
}

/**
 * Normalizes voice-to-form Yes/No values to match domain expectations (Uppercase)
 */
function normalizeYesNo(value?: string): string | null {
  if (!value) return null;
  const v = value.toLowerCase();
  if (v === "yes" || v === "true") return "Yes";
  if (v === "no" || v === "false") return "No";
  return value;
}

/**
 * Applies structured transcription data to the Gynac store.
 */
export function applyGynacTranscribedData(store: any, data: GynacFormFieldValues) {
  if (data.visitNumber) store.visitNumber.set(data.visitNumber);
  if (data.visitTime) store.visitTime.set(data.visitTime);
  if (data.consultationMode) store.consultationMode.set(data.consultationMode);
  if (data.seenBy || data.name) {
    const nameValue = data.seenBy || data.name;
    if (store.doctorName) store.doctorName.set(nameValue);
    // Note: seenBy in the store is often the ID, but we set the name for UI display
    // The Gynac form uses doctorName for display
  }
  if (data.visitCategory) store.visitCategory.set(data.visitCategory);
  if (data.branch) {
    // Try to find matching branch by name
    const matchingBranch = store.branchOptions.find((b: any) =>
      (b.name || b.branchName || "").toLowerCase().includes(data.branch!.toLowerCase())
    );
    if (matchingBranch) {
      const branchId = matchingBranch.branchId || matchingBranch.id;
      // In Gynac UI, branchName field is used for the SelectFormField and expects branchId (ID)
      if (store.formStore && store.formStore.branchName) {
        store.formStore.branchName.set(branchId.toString());
      } else if (store.branchName) {
        store.branchName.set(branchId.toString());
      }
      
      // Update the branch ID field as well
      if (store.formStore && store.formStore.branch) {
        store.formStore.branch.set(parseInt(branchId));
      } else if (store.branch) {
        store.branch.set(parseInt(branchId));
      }
    }
  }
  if (data.complaints) {
    const current = store.complaints.value || "";
    store.complaints.set(current + (current ? "\n\n" : "") + data.complaints);
  }
  if (data.doctorPrivateNotes) {
    const current = store.doctorPrivateNotes.value || "";
    store.doctorPrivateNotes.set(current + (current ? "\n\n" : "") + data.doctorPrivateNotes);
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
  if (data.cervicalScreeningDone) store.cervicalScreeningDone.set(normalizeYesNo(data.cervicalScreeningDone));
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
  if (data.bleedingDuration || (data as any).bleedingAge) store.bleedingDuration.set(data.bleedingDuration || (data as any).bleedingAge);
  if (data.painWithPeriods) store.painWithPeriods.set(normalizeYesNo(data.painWithPeriods));
  if (data.durationOfPain) store.durationOfPain.set(data.durationOfPain);
  if (data.interMenstrualBleeding) store.interMenstrualBleeding.set(data.interMenstrualBleeding.toLowerCase());
  if (data.postCoitalBleeding) store.postCoitalBleeding.set(data.postCoitalBleeding.toLowerCase());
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


  // Diagnosis (Capture New)
  const newDiagnoses = data.newDiagnosesCapture || data.diagnoses;
  if (newDiagnoses && Array.isArray(newDiagnoses)) {
    newDiagnoses.forEach((d) => {
      let targetRow = null;
      // Check if the last row is empty (has no diagnosis name) to reuse it
      const lastRow = store.diagnosisRows.length > 0 ? store.diagnosisRows[store.diagnosisRows.length - 1] : null;

      // Smart Mapping: Try to match transcribed diagnosis to system conditions
      const matchedCondition = store.diagnosisStore?.conditions?.find(
        (c: any) => c.conditionName.toLowerCase().trim() === d.diagnosis?.toLowerCase().trim()
      );

      const finalDiagnosisName = matchedCondition ? matchedCondition.conditionName : d.diagnosis;
      const finalDiagCode = matchedCondition ? matchedCondition.conditionId : 0;

      if (lastRow && !lastRow.diagnosis) {
        targetRow = lastRow;
        if (finalDiagnosisName) {
          store.updateDiagnosisRow(targetRow.id, 'diagnosis', finalDiagnosisName);
          store.updateDiagnosisRow(targetRow.id, 'diagnosisName', finalDiagnosisName);
        }
        if (finalDiagCode) store.updateDiagnosisRow(targetRow.id, 'diagCode', finalDiagCode);
        if (d.icd) store.updateDiagnosisRow(targetRow.id, 'icd', d.icd);
      } else {
        store.addDiagnosisRow(finalDiagnosisName || "", d.icd || "", finalDiagCode);
        targetRow = store.diagnosisRows[store.diagnosisRows.length - 1];
      }

      if (targetRow) {
        if (d.status) store.updateDiagnosisRow(targetRow.id, 'status', d.status.toUpperCase() === 'CONFIRMED' ? 'CONFIRMED' : 'CLINICAL');

        // Handle Plan (mapped from plan or Treatment/plan)
        const plan = d.plan || d["Treatment/plan"];
        if (plan) store.updateDiagnosisRow(targetRow.id, 'plan', plan);

        // Handle Notes/Advice
        const notes = d.notes || d.advice;
        if (notes) store.updateDiagnosisRow(targetRow.id, 'notes', notes);
      }
    });
  }

  // Investigations
  if (data.labTest) store.labTest.set(data.labTest);
  if (data.scans) store.scans.set(data.scans);
  if (data.remarks) store.advice.set(data.remarks);

  // Active Diagnosis Review (Updates existing)
  if (data.reviewActiveDiagnoses && Array.isArray(data.reviewActiveDiagnoses)) {
    data.reviewActiveDiagnoses.forEach((review) => {
      // Find the row in activeDiagnoses by diagnosis name
      const row = store.diagnosisStore?.activeDiagnoses?.find((r: any) =>
        r.diagnosis?.toLowerCase() === review.diagnosis?.toLowerCase() ||
        r.diagnosisName?.toLowerCase() === review.diagnosis?.toLowerCase()
      );

      if (row) {
        if (review.action) store.updateActiveDiagnosisRow(row.id, 'action', review.action);
        if (review.newStatus) store.updateActiveDiagnosisRow(row.id, 'newStatus', review.newStatus.toUpperCase() === 'CONFIRMED' ? 'CONFIRMED' : 'CLINICAL');
        if (review.newPlan) store.updateActiveDiagnosisRow(row.id, 'newPlan', review.newPlan);
        if (review.newNotes) store.updateActiveDiagnosisRow(row.id, 'newNotes', review.newNotes);
      }
    });
  }

  // Clinical Assessment
  if (data.impression) store.formStore.impression.set(data.impression);
  if (data.risks) store.formStore.risks.set(data.risks);
  if (data.doctorNotes) store.formStore.doctorNotes.set(data.doctorNotes);

  // Prescriptions
  if (data.prescriptions && Array.isArray(data.prescriptions)) {
    data.prescriptions.forEach((p) => {
      // Avoid duplicates if same medicine name
      const exists = store.prescriptionStore.prescriptionsList.some(
        (existing: any) => existing.medicineName.value.toLowerCase() === p.medName.toLowerCase()
      );

      if (!exists) {
        // Create a new prescription row and add it to the list
        // Note: We use the store's existing field creation logic via savePrescriptionModalData 
        // but here we can just push if we want to bypass the modal state
        // To be safe and reuse validation/formatting, we set modal fields and save
        store.prescriptionStore.resetPrescriptionModalFields();
        if (p.medName) store.prescriptionStore.prescriptionModalFields.medicineName.set(p.medName);
        if (p.dose) store.prescriptionStore.prescriptionModalFields.dose.set(p.dose);
        if (p.medIntakeTiming) store.prescriptionStore.prescriptionModalFields.medIntakeTiming.set(p.medIntakeTiming);
        if (p.frequency) store.prescriptionStore.prescriptionModalFields.frequency.set(p.frequency);
        if (p.duration) {
          store.prescriptionStore.prescriptionModalFields.duration.set(p.duration);
          // Also try to split for the UI
          const match = p.duration.match(/^(\d+)\s*(.*)$/);
          if (match) {
            store.prescriptionStore.prescriptionModalFields.durationValue.set(match[1]);
            store.prescriptionStore.prescriptionModalFields.durationUnit.set(match[2].trim() || "days");
          }
        }
        if (p.instructions) store.prescriptionStore.prescriptionModalFields.instructions.set(p.instructions);

        // Save to the list
        store.prescriptionStore.savePrescriptionModalData();
      }
    });
  }

  // Medical History
  if (data.medicalHistory && Array.isArray(data.medicalHistory)) {
    const historyData: MedicalHistoryDataPayload[] = data.medicalHistory.map(h => ({
      medicalHistoryDataId: 0,
      facilityId: 0,
      branchId: 0,
      patientId: store.currentPatientId || "",
      visitId: store.currentVisitId || 0,
      visitType: "GYNAE",
      pregnancyNo: 0,
      medicalHistoryMasterId: 0,
      category: h.category,
      name: h.name,
      meddSelectedOption: "yes", // Default to yes if dictating
      meddIsRisk: false,
      meddSince: h.dateOccurred,
      meddNotes: h.notes
    }));
    store.setMedicalHistoryData(historyData);
  }

  // Follow-up Details
  if (data.followUpUnit) {
    if (typeof store.setFollowUpUnit === 'function') {
      store.setFollowUpUnit(data.followUpUnit);
    } else {
      store.followUpUnit.set(data.followUpUnit);
    }
  }
  if (data.followUpValue) store.followUpValue.set(data.followUpValue);
  if (data.followUpDate) {
    const fuDate = dayjs(data.followUpDate);
    if (fuDate.isValid()) {
      store.followUpDate.set(fuDate.toDate());
      // Auto-set unit to specificDate if a date was dictated but no unit was specified
      if (!data.followUpUnit) store.followUpUnit.set("specificDate");
    }
  }
  if (data.nextVisitMode) {
    // Normalize to capitalization used in domain (In-Person / Online)
    const mode = data.nextVisitMode.toLowerCase().includes("online") ? "Online" : "In-Person";
    store.nextVisitMode.set(mode);
  }
  if (data.instructionsForNextVisit) store.instructionsForNextVisit.set(data.instructionsForNextVisit);
}

/**
 * Common handler for RecordButton results in Gynac forms.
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
      getPrompt: () => generateFormFillingPrompt(
        store.activeDiagnoses.map((d: any) => d.diagnosis),
        store.branchOptions.map((b: any) => b.name || b.branchName),
        store.diagnosisStore?.conditions?.map((c: any) => c.conditionName) || []
      ),
      handleData: (data: JsonObject) => {
        console.log("[GynacForm] Received transcription data:", data);
        applyGynacTranscribedData(store, data as unknown as GynacFormFieldValues);
      }
    });

    return unregister;
  }, [registerForm, store, store.diagnosisStore?.conditions]);
}
