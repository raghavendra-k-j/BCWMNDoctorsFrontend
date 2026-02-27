import { logger } from "@/core/utils/logger";
import { MedicalHistoryInputType } from "@/domain/medical-history/models/med-history-input-type";
import type { TranscribeResult } from "@/features/transcribe";
import { showApplyTranscriptionError, showApplyTranscriptionSuccess } from "@/features/transcribe/toast";
import { runInAction } from "mobx";
import { z } from "zod";
import type { MedicalHistoryEditable } from "../medical-history-editable";
import type { ColumnConfig } from "./column-config";

//#region Types & Schema
export type MasterDataPromptJson = {
    id: string;
    name: string;
    options: string[];
    isMultiSelect: boolean;
    isFreeText: boolean;
}

export const MedicalHistoryTranscriptionItemSchema = z.object({
    id: z.string(),
    option: z.union([z.string(), z.array(z.string())]).nullable().catch(null),
    since: z.coerce.string().nullable().optional(),
    isRisk: z.boolean().nullable().optional(),
    notes: z.coerce.string().nullable().optional(),
    planOfManagement: z.coerce.string().nullable().optional(),
});

export type MedicalHistoryTranscriptionItem = z.infer<typeof MedicalHistoryTranscriptionItemSchema>;

// Response wrapper schema with clearExistingData flag
export const MedicalHistoryTranscriptionResponseSchema = z.object({
    clearExistingData: z.boolean().optional().default(false),
    items: z.array(MedicalHistoryTranscriptionItemSchema),
});

export type MedicalHistoryTranscriptionResponse = z.infer<typeof MedicalHistoryTranscriptionResponseSchema>;
//#endregion

//#region Prompt Building
function buildMasterDataPrompt(editableData: MedicalHistoryEditable[]): string {
    const json: MasterDataPromptJson[] = editableData.map((item) => ({
        id: item.medicalHistoryMasterId,
        name: item.name,
        options: item.masterOptions.map(o => o.name),
        isMultiSelect: item.inputType === MedicalHistoryInputType.MULTI_SELECT,
        isFreeText: item.inputType === MedicalHistoryInputType.FREE_TEXT
    }));
    return JSON.stringify(json);
}

export function buildTranscriptionPrompt(editableData: MedicalHistoryEditable[], columnConfig: ColumnConfig): string {
    const masterDataString = buildMasterDataPrompt(editableData);
    const labelMappings = [
        columnConfig.showSinceColumn ? `- since → label: "${columnConfig.sinceLabel || "Since"}"` : null,
        columnConfig.showNotesColumn ? `- notes → label: "Notes"` : null,
        columnConfig.showRiskColumn ? `- isRisk → label: "Risk"` : null,
        columnConfig.showPlanOfManagementColumn ? `- planOfManagement → label: "Plan of Management"` : null,
    ].filter(Boolean).join("\n");
    const prompt = `
# Task
Extract medical history items from doctor's dictation into JSON format.

# Master Data (Available Items)
${masterDataString}

# Output Format
{
    "clearExistingData": true/false (set to true only if doctor explicitly says to clear/remove/replace existing data),
    "items": [
        {
            "id": "item_id_from_master_data",
            "option": ["selected_option"] or ["option1", "option2"] or null,
            "since": "year or duration (null if not mentioned)",
            "isRisk": true/false (null if not mentioned)",
            "notes": "additional details (null if not mentioned)",
            "planOfManagement": "treatment plan (null if not mentioned)"
        }
    ]
}

# Field Label(Spoken by Doctor)
${labelMappings || "- All fields use default labels"}

# Rules
1. Set clearExistingData to true only if doctor explicitly asks to clear/remove/replace ALL existing data
2. Only include items explicitly mentioned
3. ID must match exactly from Master Data
4. Option must be from the item's options list (except for free text items where option can be any string value)
5. Use array for multi-select: ["option1", "option2"]
6. Use array with one element for single-select: ["option1"]
7. Leave fields as null if not mentioned in dictation

# Examples of Clear Data Phrases
- "Clear all existing data and add..."
- "Remove everything and only include..."
- "Replace with..."
- "Start fresh with..."
- "Clear previous entries and add..."
`;
    logger.debug("Transcription Prompt", prompt);
    return prompt;
}
//#endregion

//#region Orchestrator
export function handleTranscriptionResult(
    data: TranscribeResult,
    editableData: MedicalHistoryEditable[],
    columnConfig: ColumnConfig
): boolean {
    logger.debug("Medical History Transcription Result", data.data);
    try {
        // Parse the full response (clearExistingData + items)
        const responseData = MedicalHistoryTranscriptionResponseSchema.parse(data.data);

        runInAction(() => {
            // Clear existing data if flag is set (but preserve NoDataItem)
            if (responseData.clearExistingData) {
                for (const item of editableData) {
                    // Clear all fields via public setValue
                    item.setValue(item.inputType === MedicalHistoryInputType.MULTI_SELECT ? [] : "");
                    item.setSince("");
                    item.setNotes("");
                    item.setPlanOfManagement("");
                    if (item.isRisk.isTrue) {
                        item.toggleRisk(); // Reset to false
                    }
                }
                logger.debug("Medical History Transcription: Cleared existing data");
            }

            // Apply new items from transcription
            for (const item of responseData.items) {
                const editableItem = editableData.find(e => e.medicalHistoryMasterId === item.id);
                if (!editableItem) {
                    logger.warn(`Medical History Transcription: Could not find editable item for ID: ${item.id}`);
                    continue;
                }
                // Apply selected options
                const options = Array.isArray(item.option) ? item.option : (item.option ? [item.option] : []);
                let hasValue = false;
                if (editableItem.inputType === MedicalHistoryInputType.FREE_TEXT) {
                    const freeTextValue = options.join("");
                    editableItem.setValue(freeTextValue);
                    hasValue = freeTextValue.length > 0;
                } else {
                    // masterOptions is MedHistoryMasterOptionItem[]; match by option name
                    const validOptionNames = editableItem.masterOptions.map(o => o.name);
                    const validOptions = options.filter((opt: string) => validOptionNames.includes(opt));
                    if (validOptions.length > 0) {
                        editableItem.setValue(validOptions);
                        hasValue = true;
                    } else {
                        editableItem.setValue(editableItem.inputType === MedicalHistoryInputType.MULTI_SELECT ? [] : "");
                    }
                }
                // Only apply other fields if at least one option is selected or has free text value
                if (!hasValue && editableItem.selectedOptionIds.length === 0) continue;
                if (item.since != null && columnConfig.showSinceColumn) {
                    editableItem.setSince(item.since);
                }
                if (item.isRisk != null && columnConfig.showRiskColumn) {
                    if (item.isRisk !== editableItem.isRisk.isTrue) {
                        editableItem.toggleRisk();
                    }
                }
                if (item.notes != null && columnConfig.showNotesColumn) {
                    editableItem.setNotes(item.notes);
                }
                if (item.planOfManagement != null && columnConfig.showPlanOfManagementColumn) {
                    editableItem.setPlanOfManagement(item.planOfManagement);
                }
            }
        });
        logger.debug(`Medical History Transcription: Successfully applied ${responseData.items.length} items from transcription (clearExistingData: ${responseData.clearExistingData})`);
        // Show success toast if items were applied or data was cleared
        if (responseData.items.length > 0 || responseData.clearExistingData) {
            showApplyTranscriptionSuccess();
        }
        return true;
    } catch (error) {
        logger.error("Medical History Transcription: Failed to apply transcription", error);
        showApplyTranscriptionError(error);
        return false;
    }
}
//#endregion
