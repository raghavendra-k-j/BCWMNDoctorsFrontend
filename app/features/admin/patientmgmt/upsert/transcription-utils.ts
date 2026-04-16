import { logger } from "@/core/utils/logger";
import { BloodType } from "@/domain/common/models/blood-type";
import { MenstrualCycle } from "@/domain/common/models/menstrual-cycle";
import type { TranscribeResult } from "@/features/transcribe";
import { showApplyTranscriptionError, showApplyTranscriptionSuccess } from "@/features/transcribe/toast";
import { runInAction } from "mobx";
import { z } from "zod";
import type { PatientFormStore } from "./form-store";

export const PatientTranscriptionSchema = z.object({
    branch: z.string().nullable().optional(),
    name: z.string().nullable().optional(),
    hospitalNo: z.string().nullable().optional(),
    registrationDate: z.string().nullable().optional(),
    registrationTime: z.string().nullable().optional(),
    accountCreatedBy: z.string().nullable().optional(),
    dob: z.string().nullable().optional(),
    age: z.coerce.number().int().nonnegative().nullable().optional(),
    ageMonths: z.coerce.number().int().min(0).max(11).nullable().optional(),
    phone: z.string().nullable().optional(),
    whatsappNo: z.string().nullable().optional(),
    alternatePhone: z.string().nullable().optional(),
    email: z.string().nullable().optional(),
    occupation: z.string().nullable().optional(),
    addressLine1: z.string().nullable().optional(),
    addressLine2: z.string().nullable().optional(),
    city: z.string().nullable().optional(),
    state: z.string().nullable().optional(),
    country: z.string().nullable().optional(),
    pincode: z.string().nullable().optional(),
    maritalStatus: z.string().nullable().optional(),
    salutation: z.string().nullable().optional(),
    husbandName: z.string().nullable().optional(),
    husbandOccupation: z.string().nullable().optional(),
    husbandBloodGroup: z.string().nullable().optional(),
    bloodGroup: z.string().nullable().optional(),
    menstrualCycle: z.string().nullable().optional(),
    emergencyContactName: z.string().nullable().optional(),
    emergencyContactRelationship: z.string().nullable().optional(),
    emergencyContactPhone: z.string().nullable().optional(),
    regMode: z.string().nullable().optional(),
    sameaswhatsappnumber: z.boolean().nullable().optional(),
});

export type PatientTranscriptionData = z.infer<typeof PatientTranscriptionSchema>;

export interface PatientTranscriptionConfig {
    accountCreatedBy: string[];
    maritalStatusOptions: string[];
    salutationOptions: string[];
    bloodTypeOptions: string[];
    menstrualCycleOptions: string[];
    emergencyContactRelationships: string[];
    registrationModeOptions: string[];
    branchOptions: Array<{ name: string; branchId: string }>;
    isSelfRegistration: boolean;
    isUpdate: boolean;
}

export function buildTranscriptionPrompt(config: PatientTranscriptionConfig): string {
    const sections = [
        `# Task
Extract patient information from doctor's dictation into JSON format.

# Available Options`,
        `## Account Created By Options
${config.accountCreatedBy.map(opt => `- "${opt}"`).join("\n")}`,
        `## Marital Status Options
${config.maritalStatusOptions.map(opt => `- "${opt}"`).join("\n")}`,
        `## Salutation Options
${config.salutationOptions.map(opt => `- "${opt}"`).join("\n")}`,
        `## Blood Type Options
${config.bloodTypeOptions.map(opt => `- "${opt}"`).join("\n")}`,
        `## Menstrual Cycle Options
${config.menstrualCycleOptions.map(opt => `- "${opt}"`).join("\n")}`,
        `## Emergency Contact Relationship Options
${config.emergencyContactRelationships.map(opt => `- "${opt}"`).join("\n")}`,
        `## Registration Mode Options
${config.registrationModeOptions.map(opt => `- "${opt}"`).join("\n")}`,
        `## Branch Options
${config.branchOptions.map(opt => `- "${opt.name}" (ID: ${opt.branchId})`).join("\n")}

        `,
        `# Output Format
{
    "noVoiceDetected": false,
    "contentMismatch": false,
    "salutation": "One of the salutation options",
    "name": "Full patient name",
    "hospitalNo": "Hospital number (if mentioned)",
    "branch": "Branch ID (from branch options - return ONLY the ID string, not the name)",
    "registrationDate": "Registration date as YYYY-MM-DD",
    "registrationTime": "Registration time as HH:MM (24-hour format)",
    "accountCreatedBy": "One of the account created by options",
    "dob": "Date of birth as YYYY-MM-DD (if mentioned or null, do not compute from age)",
    "age": 25 (number or null, only if dob is not provided, represent years),
    "ageMonths": 6 (number or null, 0-11, represent months),
    "phone": "Primary phone number",
    "whatsappNo": "WhatsApp number",
    "alternatePhone": "Alternate phone number",
    "email": "Email address",
    "occupation": "Patient's occupation",
    "addressLine1": "Street address",
    "addressLine2": "Apartment/suite/floor",
    "city": "City name",
    "state": "State name",
    "country": "Country name",
    "pincode": "Postal/ZIP code",
    "maritalStatus": "One of the marital status options",
    "husbandName": "Husband's name (if married)",
    "husbandOccupation": "Husband's occupation",
    "husbandBloodGroup": "One of the blood type options",
    "bloodGroup": "Patient's blood type",
    "menstrualCycle": "One of the menstrual cycle options",
    "emergencyContactName": "Emergency contact person's name",
    "emergencyContactRelationship": "Relationship (from options)",
    "emergencyContactPhone": "Emergency contact phone",
    "regMode": "One of the registration mode options",
    "sameaswhatsappnumber": true/false (Set to true if user says "same as whatsapp number" or "whatsapp same as primary phone number" or "whatsapp same as phone number")
}

# Rules
1. Only include fields that are explicitly mentioned in the dictation
2. Use null for fields that are not mentioned
3. Dates should be in ISO format (YYYY-MM-DD) or as age descriptions
4. Time should be in HH:MM (24-hour format)
5. Phone numbers should include country code if mentioned (e.g., +91)
6. Age can be provided as number or derived from DOB/year of birth
7. For marital status, salutation, blood types, menstrual cycle, and relationships - use ONLY the provided options
8. For branch field, return ONLY the branch ID (number or string), not the branch object
9. Leave optional fields as null if not mentioned
10. addressLine1, city, and pincode are typically required - extract them if mentioned
11. If the user indicates that the WhatsApp number is the same as the primary phone number (e.g., "same as whatsapp number", "whatsapp same as primary phone"), set "sameaswhatsappnumber" to true.
${config.isUpdate ? "12. This is an UPDATE operation - extract only fields that the doctor wants to change" : "12. This is a NEW patient registration - extract all available information"}`,
    ];

    const prompt = sections.join("\n\n");
    logger.debug("[PatientTranscription] Generated prompt", prompt);
    return prompt;
}

export function handleTranscriptionResult(
    data: TranscribeResult,
    formStore: PatientFormStore
): boolean {
    try {
        logger.debug("[PatientTranscription] Received transcription data:", data.data);
        const patientData = PatientTranscriptionSchema.parse(data.data);

        runInAction(() => {
            if (patientData.name) {
                formStore.name.set(patientData.name);
            }
            if (patientData.hospitalNo) {
                const isHospitalNoDisabled = formStore.parentStore.isSelfRegistration || (formStore.parentStore.isUpdate && formStore.parentStore.sessionStore.isPatientLoggedIn);
                if (!isHospitalNoDisabled) {
                    formStore.hospitalNo.set(patientData.hospitalNo);
                }
            }
            if (patientData.registrationDate) {
                const isRegDateDisabled = formStore.parentStore.sessionStore.isPatientLoggedIn || formStore.parentStore.isSelfRegistration;
                if (!isRegDateDisabled) {
                    const isoDateMatch = patientData.registrationDate.match(/\d{4}-\d{2}-\d{2}/);
                    if (isoDateMatch) {
                        const parsedDate = new Date(isoDateMatch[0]);
                        if (!isNaN(parsedDate.getTime())) {
                            formStore.registrationDate.set(parsedDate);
                        }
                    }
                }
            }
            if (patientData.registrationTime) {
                const isRegTimeDisabled = formStore.parentStore.sessionStore.isPatientLoggedIn || formStore.parentStore.isSelfRegistration;
                if (!isRegTimeDisabled) {
                    const timeMatch = patientData.registrationTime.match(/(\d{1,2}):(\d{2})/);
                    if (timeMatch) {
                        const hours = parseInt(timeMatch[1], 10);
                        const minutes = parseInt(timeMatch[2], 10);
                        if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
                            formStore.registrationTime.set({ hours, minutes });
                        }
                    }
                }
            }
            if (patientData.dob) {
                const isoDateMatch = patientData.dob.match(/\d{4}-\d{2}-\d{2}/);
                if (isoDateMatch) {
                    const parsedDate = new Date(isoDateMatch[0]);
                    if (!isNaN(parsedDate.getTime())) {
                        formStore.dob.set(parsedDate);
                    }
                } else {
                    const yearMatch = patientData.dob.match(/(?:year|born)\s*(?:in)?\s*(\d{4})/i);
                    if (yearMatch) {
                        const year = parseInt(yearMatch[1], 10);
                        const estimatedDate = new Date(year, 0, 1);
                        formStore.dob.set(estimatedDate);
                    }
                }
            }
            if (patientData.age != null && patientData.age >= 0) {
                formStore.age.set(patientData.age.toString());
            }
            if (patientData.ageMonths != null && patientData.ageMonths >= 0) {
                formStore.ageMonths.set(patientData.ageMonths.toString());
            }
            if (patientData.accountCreatedBy) {
                formStore.accountCreatedBy.set(patientData.accountCreatedBy);
            }
            if (patientData.phone && !formStore.parentStore.isUpdate) {
                formStore.phone.set(patientData.phone);
            }
            if (patientData.whatsappNo) {
                formStore.whatsappNo.set(patientData.whatsappNo);
            }
            if (patientData.sameaswhatsappnumber === true) {
                formStore.onSameAsPhoneChange(true);
            }
            if (patientData.alternatePhone) {
                formStore.phoneSecondary.set(patientData.alternatePhone);
            }
            if (patientData.email) {
                formStore.email.set(patientData.email);
            }
            if (patientData.occupation) {
                formStore.occupation.set(patientData.occupation);
            }
            if (patientData.addressLine1) {
                formStore.addressLine1.set(patientData.addressLine1);
            }
            if (patientData.addressLine2) {
                formStore.addressLine2.set(patientData.addressLine2);
            }
            if (patientData.city) {
                formStore.city.set(patientData.city);
            }
            if (patientData.state) {
                formStore.state.set(patientData.state);
            }
            if (patientData.country) {
                formStore.country.set(patientData.country);
            }
            if (patientData.pincode) {
                formStore.pincode.set(patientData.pincode);
            }
            if (patientData.maritalStatus) {
                formStore.maritalStatus.set(patientData.maritalStatus);
            }
            if (patientData.salutation) {
                formStore.salutation.set(patientData.salutation);
            }
            if (patientData.husbandName) {
                formStore.husbandName.set(patientData.husbandName);
            }
            if (patientData.husbandOccupation) {
                formStore.husbandOccupation.set(patientData.husbandOccupation);
            }
            if (patientData.husbandBloodGroup) {
                const normalizedInput = patientData.husbandBloodGroup.replace(/\s/g, "").toUpperCase();
                const bloodType = BloodType.values.find(bt => bt.label.toUpperCase() === normalizedInput);
                if (bloodType) {
                    formStore.husbandBloodType.set(bloodType);
                } else {
                    logger.warn(`[PatientTranscription] Invalid husband blood type: ${patientData.husbandBloodGroup}`);
                }
            }
            if (patientData.bloodGroup) {
                const normalizedInput = patientData.bloodGroup.replace(/\s/g, "").toUpperCase();
                const bloodType = BloodType.values.find(bt => bt.label.toUpperCase() === normalizedInput);
                if (bloodType) {
                    formStore.bloodType.set(bloodType);
                } else {
                    logger.warn(`[PatientTranscription] Invalid blood type: ${patientData.bloodGroup}`);
                }
            }
            if (patientData.menstrualCycle) {
                const normalizedInput = patientData.menstrualCycle.replace(/\s/g, "").toUpperCase();
                const cycle = MenstrualCycle.values.find(mc => mc.label.toUpperCase() === normalizedInput);
                if (cycle) {
                    formStore.menstrualCycle.set(cycle);
                } else {
                    logger.warn(`[PatientTranscription] Invalid menstrual cycle: ${patientData.menstrualCycle}`);
                }
            }
            if (patientData.emergencyContactName) {
                formStore.emergencyContactName.set(patientData.emergencyContactName);
            }
            if (patientData.emergencyContactRelationship) {
                formStore.emergencyContactRelationship.set(patientData.emergencyContactRelationship);
            }
            if (patientData.emergencyContactPhone) {
                formStore.emergencyContactPhone.set(patientData.emergencyContactPhone);
            }
            if (patientData.branch != null && formStore.parentStore.branchOptions) {
                const isBranchDisabled = formStore.parentStore.isUpdate && formStore.parentStore.sessionStore.isPatientLoggedIn;
                if (!formStore.parentStore.isSelfRegistration && !isBranchDisabled) {
                    const branchIdStr = patientData.branch;
                    const selectedBranch = formStore.parentStore.branchOptions.find(
                        b => b.branchId === branchIdStr
                    );
                    if (selectedBranch) {
                        formStore.branch.set(selectedBranch);
                    } else {
                        logger.warn(`[PatientTranscription] Branch not found with ID: ${patientData.branch}`);
                    }
                }
            }
            if (patientData.regMode) {
                const isRegModeDisabled = formStore.parentStore.isUpdate && formStore.parentStore.sessionStore.isPatientLoggedIn;
                if (!formStore.parentStore.isSelfRegistration && !isRegModeDisabled) {
                    formStore.regMode.set(patientData.regMode);
                }
            }
        });

        logger.info("[PatientTranscription] Successfully populated form from transcription");
        showApplyTranscriptionSuccess();
        return true;
    } catch (error) {
        logger.error("[PatientTranscription] Failed to process transcription result", error);
        showApplyTranscriptionError(error);
        return false;
    }
}
