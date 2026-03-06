import dayjs from "dayjs";
import { useEffect } from "react";
import type { JsonObject } from "@/core/types/json";
import { useGlobalTranscriber, type TranscribeResult } from "@/features/transcribe";
import type { ConsultationFormStore } from "./store";

// Voice-to-Form: Generate prompt with form schema for AI transcription
export function generateConsultationFormPrompt(): string {
    return `You are a medical transcription assistant. Listen to the doctor's dictation and extract structured data to fill a general consultation form.

Return ONLY a valid JSON object with the fields that were mentioned. Do not include fields that were not mentioned.

CRITICAL INSTRUCTIONS:
1. **Formatting Multi-item Lists**: If the doctor mentions multiple symptoms, complaints, diagnoses, risks, or plans, format them as a clear list separating each item with a newline.
   Example: "Patient has fever, cough and cold" -> {"symptoms": "Fever\\nCough\\nCold"}
2. **Visit Type**: One of ["First-time", "Follow-up", "Reports review", "Triage"].
3. **Visit Category**: One of ["ANC", "PNC", "Others"].
4. **Follow-up**: 
   - Use "followUpType": "days" or "weeks" for relative dates.
   - Use "followUpType": "specificDate" (YYYY-MM-DD) if a calendar date is mentioned.
   - "followUpMode" must be "In-Person" or "Online".

Available form fields and their valid values:

**Visit Details:**
- visitNumber: string (e.g., "1", "2")
- visitType: string (Allowed: ["First-time", "Follow-up", "Reports review", "Triage"])
- visitCategory: string (Allowed: ["ANC", "PNC", "Others"])
- status: string (Patient status, GA in ANC, or general status)
- seenBy: string (doctor's name)

**Clinical Assessment:**
- chiefComplaints: string (Format as newline separated list if multiple)
- symptoms: string (Format as newline separated list if multiple)
- diagnosis: string (Format as newline separated list if multiple)
- risks: string (Identified risks)
- planOfManagement: string (Treatment plan, split into lines)
- doctorNotes: string (Private clinical notes)

**Investigations:**
- labTests: string (lab tests or investigations ordered)
- scansImaging: string (scans, X-rays, or imaging ordered)

**Follow-up Details:**
- followUpValue: string (number)
- followUpType: one of ["none", "days", "weeks", "specificDate"]
- followUpDate: date string in YYYY-MM-DD format
- followUpMode: one of ["In-Person", "Online"]
- followUpInstructions: string

Example Scenarios to guide extraction:
- **Scenario 1 (ANC Visit):** "This is an ANC follow-up for Mrs. Smith. Her current GA is 24 weeks. She has slight back pain but no other issues. Plan is routine checkup."
  Response: {"visitCategory": "ANC", "status": "24 weeks", "symptoms": "Slight back pain", "planOfManagement": "Routine checkup"}
- **Scenario 2 (Follow-up):** "Seeing patient for follow up. Symptoms of fever have resolved, but still has dry cough. Diagnosis is viral bronchitis. Come back in 2 weeks for in-person review."
  Response: {"visitType": "Follow-up", "symptoms": "Fever resolved\\nDry cough", "diagnosis": "Viral bronchitis", "followUpValue": "2", "followUpType": "weeks", "followUpMode": "In-Person"}
- **Scenario 3 (Complex Complaints):** "Patient presents with headache, nausea, and blurred vision for 2 days. Risks of hypertension noted. Ordered CBC and Urine routine."
  Response: {"chiefComplaints": "Headache\\nNausea\\nBlurred vision", "risks": "Hypertension", "labTests": "CBC\\nUrine routine"}

IMPORTANT: Return ONLY the JSON object, no other text.`;
}

// Exported interface for voice transcription field values
export interface ConsultationFormFieldValues {
    visitNumber?: string;
    visitType?: string;
    seenBy?: string;
    chiefComplaints?: string;
    symptoms?: string;
    diagnosis?: string;
    risks?: string;
    planOfManagement?: string;
    doctorNotes?: string;
    labTests?: string;
    scansImaging?: string;
    followUpValue?: string;
    followUpType?: string;
    followUpDate?: string;
    followUpMode?: string;
    followUpInstructions?: string;
    visitCategory?: string;
    status?: string;
}

/**
 * Applies structured transcription data to the Consultation form store.
 */
export function applyConsultationTranscribedData(store: ConsultationFormStore, data: ConsultationFormFieldValues) {
    if (data.visitNumber) store.visitForm.visitNumber.set(data.visitNumber);
    if (data.visitType) store.visitForm.visitType.set(data.visitType);
    if (data.visitCategory) store.visitForm.visitCategory.set(data.visitCategory);
    if (data.status) store.visitForm.status.set(data.status);
    if (data.seenBy) store.visitForm.seenBy.set(data.seenBy);

    if (data.chiefComplaints) {
        const current = store.visitForm.chiefComplaints.value || "";
        store.visitForm.chiefComplaints.set(current + (current ? "\n\n" : "") + data.chiefComplaints);
    }

    if (data.symptoms) {
        const current = store.visitForm.symptoms.value || "";
        store.visitForm.symptoms.set(current + (current ? "\n\n" : "") + data.symptoms);
    }

    if (data.diagnosis) {
        const current = store.visitForm.diagnosis.value || "";
        store.visitForm.diagnosis.set(current + (current ? "\n\n" : "") + data.diagnosis);
    }

    if (data.risks) {
        const current = store.visitForm.risks.value || "";
        store.visitForm.risks.set(current + (current ? "\n\n" : "") + data.risks);
    }

    if (data.planOfManagement) {
        const current = store.visitForm.planOfManagement.value || "";
        store.visitForm.planOfManagement.set(current + (current ? "\n\n" : "") + data.planOfManagement);
    }

    if (data.doctorNotes) {
        const current = store.visitForm.doctorNotes.value || "";
        store.visitForm.doctorNotes.set(current + (current ? "\n\n" : "") + data.doctorNotes);
    }

    if (data.labTests) store.labsScans.labTests.set(data.labTests);
    if (data.scansImaging) store.labsScans.scansImaging.set(data.scansImaging);

    // Prescriptions
    if (data.prescriptions && Array.isArray(data.prescriptions)) {
        data.prescriptions.forEach((p, index) => {
            const newRow = store.prescriptionStore.createPrescriptionRow(p as any, index);
            store.prescriptionStore.prescriptionsList.push(newRow);
        });
    }

    if (data.followUpValue) store.nextAppointment.followUpValue.set(data.followUpValue);
    if (data.followUpMode) {
        let mode = data.followUpMode;
        if (mode.toLowerCase().includes("in-person") || mode.toLowerCase().includes("in person")) {
            mode = "In-Person";
        } else if (mode.toLowerCase().includes("online")) {
            mode = "Online";
        }
        store.nextAppointment.nextVisitMode.set(mode);
    }
    if (data.followUpInstructions) store.nextAppointment.instructionsForNextVisit.set(data.followUpInstructions);

    if (data.followUpDate) {
        const fuDate = dayjs(data.followUpDate);
        if (fuDate.isValid()) {
            store.nextAppointment.followUpDate.set(fuDate.toDate());
            store.nextAppointment.followUpType.set("specificDate");
        }
    }
}

// Common handler for RecordButton results in Consultation forms.
export function handleConsultationTranscriptionResult(result: TranscribeResult, store: ConsultationFormStore) {
    const text = result.data._text?.trim();
    if (!text) return;

    try {
        let jsonStr = text;
        const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (jsonMatch) {
            jsonStr = jsonMatch[1].trim();
        }

        const data: ConsultationFormFieldValues = JSON.parse(jsonStr);
        applyConsultationTranscribedData(store, data);
        console.log("Consultation form filled from voice:", data);
    } catch (e) {
        console.warn("Could not parse as JSON, adding as notes:", e);
        const current = store.visitForm.doctorNotes.value || "";
        store.visitForm.doctorNotes.set(current + (current ? "\n\n" : "") + text);
    }
}

// Voice-to-Form: Generate prompt for bulk prescription entry in Prescription Tab
export function generatePrescriptionTabPrompt(): string {
    return `You are a medical assistant. Listen to the doctor dictate one or more prescriptions and extract the details.

Return ONLY a valid JSON object with an array of prescriptions.

Available fields for each prescription:
- medicineName: string
- dose: string (e.g. "500mg", "1 tab")
- medIntakeTiming: one of ["before_meal", "after_meal", "with_meal", "empty_stomach", "anytime"]
- frequency: string (e.g. "1-0-1", "OD", "BD")
- duration: string (e.g. "5 days", "1 week")
- instructions: string (special instructions)

Example:
{"prescriptions": [{"medicineName": "Paracetamol", "dose": "650mg", "frequency": "SOS", "duration": "3 days", "medIntakeTiming": "after_meal"}]}

IMPORTANT: Return ONLY the JSON object.`;
}

export interface PrescriptionTabValues {
    prescriptions?: {
        medicineName?: string;
        dose?: string;
        medIntakeTiming?: string;
        frequency?: string;
        duration?: string;
        instructions?: string;
    }[];
}

export function applyPrescriptionTabTranscribedData(store: ConsultationFormStore, data: PrescriptionTabValues) {
    if (data.prescriptions && Array.isArray(data.prescriptions)) {
        data.prescriptions.forEach((p, index) => {
            const newRow = store.prescriptionStore.createPrescriptionRow(p as any, index);
            store.prescriptionStore.prescriptionsList.push(newRow);
        });
    }
}

export function handlePrescriptionTabTranscriptionResult(result: TranscribeResult, store: ConsultationFormStore) {
    const text = result.data._text?.trim();
    if (!text) return;

    try {
        let jsonStr = text;
        const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (jsonMatch) {
            jsonStr = jsonMatch[1].trim();
        }
        const data: PrescriptionTabValues = JSON.parse(jsonStr);
        applyPrescriptionTabTranscribedData(store, data);
    } catch (e) {
        console.warn("Could not parse prescription JSON:", e);
    }
}

// Custom hook to handle voice transcription registration
export function useConsultationTranscription(store: ConsultationFormStore) {
    const { registerForm } = useGlobalTranscriber();

    useEffect(() => {
        const unregister = registerForm({
            id: "consultation-form",
            name: "Consultation Form",
            getPrompt: generateConsultationFormPrompt,
            handleData: (data: JsonObject) => {
                console.log("[ConsultationForm] Received transcription data:", data);
                applyConsultationTranscribedData(store, data as unknown as ConsultationFormFieldValues);
            }
        });

        return unregister;
    }, [registerForm, store]);
}
