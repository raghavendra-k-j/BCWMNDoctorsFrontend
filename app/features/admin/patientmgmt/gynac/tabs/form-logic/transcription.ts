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
- visitCategory: one of ["Normal", "Emergency", "Follow-up"]
- branch: string (branch name)

**Present Complaint:**
- complaints: string (free text description)
- doctorPrivateNotes: string (private notes not visible to patient)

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

**Diagnosis:**
- diagnoses: array of objects with the following fields:
  - diagnosis: string (Diagnosis Search/Name)
  - icd: string (ICD Code)
  - status: one of ["CLINICAL", "CONFIRMED"] (Origin)
  - Treatment/plan: one of ["Medical", "Surgery", "Mirena", "Conservative", "Referral"]
  - advice: string (Advice/Notes for this diagnosis)

**Investigations:**
- labTest: string (lab tests ordered)
- scans: string (scans or imaging ordered)
- remarks: string (remarks or advice/summary)

**Follow-up Details:**
- followUpOption: one of [${FollowUpOption.values.map(o => `"${o.value}"`).join(', ')}]
- numberOfDays: string (number of days/weeks)
- followUpDate: date string in YYYY-MM-DD format
- nextVisitMode: one of ["in_person", "online"]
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
  diagnoses?: {
    diagnosis: string;
    icd?: string;
    status?: string;
    plan?: string;
    "Treatment/plan"?: string;
    advice?: string;
    notes?: string;
  }[];
  labTest?: string;
  scans?: string;
  remarks?: string;
  followUpOption?: string;
  numberOfDays?: string;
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
2. New Origin/Status: "CLINICAL" or "CONFIRMED".
3. New Plan: "Medical", "Surgery", "Mirena", "Conservative", "Referral".
4. New Advice/Notes: Free text.

Return JSON only:
{
  "action": "...",
  "newStatus": "...",
  "newPlan": "...",
  "newNotes": "..."
}
`;
}

/**
 * Applies structured transcription data to the Gynac store.
 */
export function applyGynacTranscribedData(store: any, data: GynacFormFieldValues) {
  if (data.visitNumber) store.visitNumber.set(data.visitNumber);
  if (data.visitTime) store.visitTime.set(data.visitTime);
  if (data.consultationMode) store.consultationMode.set(data.consultationMode);
  if (data.seenBy) store.seenBy.set(data.seenBy);
  if (data.visitCategory) store.visitCategory.set(data.visitCategory);
  if (data.branch) {
    // Try to find matching branch by name
    const matchingBranch = store.branchOptions.find((b: any) =>
      b.branchName.toLowerCase().includes(data.branch!.toLowerCase())
    );
    if (matchingBranch) {
      store.branch.set(matchingBranch.branchId);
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


  // Diagnosis
  if (data.diagnoses && Array.isArray(data.diagnoses)) {
    data.diagnoses.forEach((d) => {
      let targetRow = null;
      // Check if the last row is empty (has no diagnosis name) to reuse it
      const lastRow = store.diagnosisRows.length > 0 ? store.diagnosisRows[store.diagnosisRows.length - 1] : null;

      if (lastRow && !lastRow.diagnosis) {
        targetRow = lastRow;
        if (d.diagnosis) store.updateDiagnosisRow(targetRow.id, 'diagnosis', d.diagnosis);
        if (d.icd) store.updateDiagnosisRow(targetRow.id, 'icd', d.icd);
      } else {
        store.addDiagnosisRow(d.diagnosis || "", d.icd || "");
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

  // Follow-up Details
  if (data.followUpOption) store.followUpOption.set(data.followUpOption);
  if (data.numberOfDays) store.numberOfDays.set(data.numberOfDays);
  if (data.followUpDate) {
    const fuDate = dayjs(data.followUpDate);
    if (fuDate.isValid()) {
      store.followUpDate.set(fuDate.toDate());
    }
  }
  if (data.nextVisitMode) store.nextVisitMode.set(data.nextVisitMode);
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
      getPrompt: generateFormFillingPrompt,
      handleData: (data: JsonObject) => {
        console.log("[GynacForm] Received transcription data:", data);
        applyGynacTranscribedData(store, data as unknown as GynacFormFieldValues);
      }
    });

    return unregister;
  }, [registerForm, store]);
}
