import dayjs from "dayjs";
import { useEffect } from "react";
import type { JsonObject } from "@/core/types/json";
import { useGlobalTranscriber, type TranscribeResult } from "@/features/transcribe";
import type { ConsultationFormStore } from "./store";

// Voice-to-Form: Generate prompt with form schema for AI transcription
export function generateConsultationFormPrompt(): string {
    return `You are a medical transcription assistant. Listen to the doctor's dictation and extract structured data to fill a general consultation form.

Return ONLY a valid JSON object with the fields that were mentioned. Do not include fields that were not mentioned.

Available form fields and their valid values:

**Visit Details:**
- visitNumber: string (e.g., "1", "2")
- visitType: string (Description: First-time, Follow-up, etc. Allowed: ["First-time", "Follow-up", "Reports review", "Triage"])
- visitCategory: string (Category: ANC/PNC. Allowed: ["ANC", "PNC", "Others"])
- status: string (Patient status/GA)
- seenBy: string (doctor's name)

**Clinical Assessment:**
- chiefComplaints: string (free text)
- symptoms: string (free text)
- diagnosis: string (free text)
- risks: string (free text)
- planOfManagement: string (free text)
- doctorNotes: string (private notes)

**Investigations:**
- labTests: string (lab tests ordered)
- scansImaging: string (scans or imaging ordered)

**Prescriptions:**
- prescriptions: array of objects with the following fields:
  - medicineName: string
  - dose: string
  - medIntakeTiming: string
  - frequency: string
  - duration: string
  - route: string
  - instructions: string

**Follow-up Details:**
- followUpValue: string (number)
- followUpType: one of ["none", "days", "weeks", "specificDate"] (use specificDate for manual date mentioned)
- followUpDate: date string in YYYY-MM-DD format (if specific date mentioned)
- followUpMode: one of ["In-Person", "Online"]
- followUpInstructions: string

Example response:
{"PresentingComplaints": "Fever for 3 days", "diagnosis": "Viral Fever", "prescriptions": [{"medicineName": "Paracetamol", "dose": "500mg", "frequency": "BD", "duration": "3 days"}]}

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
    prescriptions?: {
        medicineName?: string;
        dose?: string;
        medIntakeTiming?: string;
        frequency?: string;
        duration?: string;
        route?: string;
        instructions?: string;
    }[];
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
        data.prescriptions.forEach((p) => {
            // Create a new prescription row in the modal fields to extract values
            // But store logic is to add to list via modal or directly.
            // We'll mimic adding to the list directly since we have the data.

            // We need to construct a PrescriptionRow. 
            // The store seems to manage `prescriptionsList` directly in `populateForm`.
            // Let's modify the store to allow adding a prescription easily, or manually construct the row here.
            // Since `FieldState` is needed, we have to create them.

            const newRow: any = {
                id: null,
                medicineName: store.prescriptionForm.field("medicineName_" + Date.now() + Math.random(), p.medicineName || ""),
                dose: store.prescriptionForm.field("dose_" + Date.now() + Math.random(), p.dose || ""),
                medIntakeTiming: store.prescriptionForm.field("medIntakeTiming_" + Date.now() + Math.random(), p.medIntakeTiming || ""),
                frequency: store.prescriptionForm.field("frequency_" + Date.now() + Math.random(), p.frequency || ""),
                duration: store.prescriptionForm.field("duration_" + Date.now() + Math.random(), p.duration || ""),
                route: store.prescriptionForm.field("route_" + Date.now() + Math.random(), p.route || ""),
                instructions: store.prescriptionForm.field("instructions_" + Date.now() + Math.random(), p.instructions || ""),
            };

            store.prescriptionsList.push(newRow);
        });
    }

    // Follow-up Details
    if (data.followUpType) {
        let type = data.followUpType;
        if (type === "date") type = "specificDate";
        if (type === "no_followup") type = "none";
        store.nextAppointment.followUpType.set(type);
    }
    if (data.followUpValue) store.nextAppointment.followUpValue.set(data.followUpValue);
    if (data.followUpMode) {
        let mode = data.followUpMode;
        // Map prompt values/variations to exact UI values "In-Person"/"Online"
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
        // Attempt to extract JSON if wrapped in markdown
        const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (jsonMatch) {
            jsonStr = jsonMatch[1].trim();
        }

        const data: ConsultationFormFieldValues = JSON.parse(jsonStr);
        applyConsultationTranscribedData(store, data);
        console.log("Consultation form filled from voice:", data);
    } catch (e) {
        console.warn("Could not parse as JSON, adding as notes:", e);
        // If parsing fails, append text to doctor notes as fallback
        const current = store.visitForm.doctorNotes.value || "";
        store.visitForm.doctorNotes.set(current + (current ? "\n\n" : "") + text);
    }
}

// Voice-to-Form: Generate prompt for single prescription entry (Modal)
export function generatePrescriptionModalPrompt(): string {
    return `You are a medical assistant. Listen to the doctor dictate a single prescription and extract the details.

Return ONLY a valid JSON object.

Available fields:
- medicineName: string
- dose: string (e.g. "500mg", "1 tab")
- medIntakeTiming: one of ["before_meal", "after_meal", "with_meal", "empty_stomach", "anytime"]
- frequency: string (e.g. "1-0-1", "OD", "BD")
- duration: string (e.g. "5 days", "1 week")
- instructions: string (special instructions)

Example:
{"medicineName": "Paracetamol", "dose": "650mg", "frequency": "SOS", "duration": "3 days", "medIntakeTiming": "after_meal"}

IMPORTANT: Return ONLY the JSON object.`;
}

export interface PrescriptionModalValues {
    medicineName?: string;
    dose?: string;
    medIntakeTiming?: string;
    frequency?: string;
    duration?: string;
    instructions?: string;
}

export function applyPrescriptionModalTranscribedData(store: ConsultationFormStore, data: PrescriptionModalValues) {
    if (data.medicineName) store.prescriptionModalFields.medicineName?.set(data.medicineName);
    if (data.dose) store.prescriptionModalFields.dose?.set(data.dose);
    if (data.medIntakeTiming) store.prescriptionModalFields.medIntakeTiming?.set(data.medIntakeTiming);
    if (data.frequency) store.prescriptionModalFields.frequency?.set(data.frequency);
    if (data.duration) store.prescriptionModalFields.duration?.set(data.duration);
    if (data.instructions) {
        const current = store.prescriptionModalFields.instructions?.value || "";
        store.prescriptionModalFields.instructions?.set(current + (current ? "\n" : "") + data.instructions);
    }
}

export function handlePrescriptionModalTranscriptionResult(result: TranscribeResult, store: ConsultationFormStore) {
    const text = result.data._text?.trim();
    if (!text) return;

    try {
        let jsonStr = text;
        const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (jsonMatch) {
            jsonStr = jsonMatch[1].trim();
        }
        const data: PrescriptionModalValues = JSON.parse(jsonStr);
        applyPrescriptionModalTranscribedData(store, data);
    } catch (e) {
        console.warn("Could not parse prescription JSON, appending to instructions:", e);
        const current = store.prescriptionModalFields.instructions?.value || "";
        store.prescriptionModalFields.instructions?.set(current + (current ? " " : "") + text);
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
