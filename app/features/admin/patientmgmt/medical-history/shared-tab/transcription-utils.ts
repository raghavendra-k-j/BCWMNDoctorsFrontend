import { logger } from "@/core/utils/logger";
import { MedicalHistoryInputType } from "@/domain/medical-history/models/med-history-input-type";
import type { TranscribeResult } from "@/features/transcribe";
import { showApplyTranscriptionError, showApplyTranscriptionSuccess } from "@/features/transcribe/toast";
import { runInAction } from "mobx";
import { z } from "zod";
import type { MedicalHistoryEditable } from "../medical-history-editable";
import type { ColumnConfig } from "./column-config";

//#region Types & Schema
export type MasterDataPromptOptionJson = {
    optionId: string;
    optionName: string;
}

export type MasterDataPromptJson = {
    id: string;
    name: string;
    inputType: string;
    options: MasterDataPromptOptionJson[];
}

export const MedicalHistoryTranscriptionItemSchema = z.object({
    id: z.string(),
    option: z.union([z.string(), z.array(z.string())]).nullable().catch(null),
    unspecifiedOption: z.union([z.string(), z.null()]).catch(null).optional(),
    textValue: z.coerce.string().nullable().optional(),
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
        inputType: item.inputType,
        options: item.masterOptions.map(o => ({ optionId: o.medHistoryMasterOptionId, optionName: o.name })),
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
Extract medical history items from doctor's dictation into structured JSON using the master data below.

# Master Data
${masterDataString}

# Output Format
\`\`\`json
{
  "clearExistingData": false,
  "items": [
    {
      "id": "master data id",
      "option": ["optionId"] or null,
      "unspecifiedOption": null / "" / "what doctor said",
      "textValue": "string or null",
      "since": "year/duration or null",
      "isRisk": true/false/null,
      "notes": "string or null",
      "planOfManagement": "string or null"
    }
  ]
}
\`\`\`

# Rules
1. **clearExistingData** → \`true\` only if doctor explicitly says to clear/remove/replace/reset all data. Default: \`false\`.
2. Only include conditions explicitly mentioned in the dictation.
3. **SINGLE_SELECT / MULTI_SELECT** → populate \`option\` with \`optionId\` values (not names); set \`textValue: null\`.
4. **FREE_TEXT** (\`inputType: "FREE_TEXT"\`) → populate \`textValue\` with spoken text; set \`option: null\`.
5. Single-select uses one-element array: \`["optionId"]\`. Multi-select: \`["id1", "id2"]\`.
6. **unspecifiedOption** → only populated when \`option\` is \`null\`:
   - Option matched valid master data → \`unspecifiedOption: null\`
   - Condition mentioned but no subtype spoken → \`unspecifiedOption: ""\`
   - Subtype spoken but not in master data → \`unspecifiedOption: "exact words spoken"\`
7. Fields not mentioned → \`null\`.

# Spoken Field Labels
${labelMappings || "- All fields use default labels"}

# Examples

| Dictation | \`option\` | \`unspecifiedOption\` |
|---|---|---|
| *"diabetes type 2"* | \`["2"]\` | \`null\` |
| *"diabetes"* | \`null\` | \`""\` |
| *"diabetes borderline"* | \`null\` | \`"borderline"\` |

# Clear Data Phrases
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
                // Apply value based on input type
                let hasValue = false;
                if (editableItem.inputType === MedicalHistoryInputType.FREE_TEXT) {
                    // FREE_TEXT: use the dedicated textValue field
                    const freeTextValue = item.textValue ?? '';
                    editableItem.setValue(freeTextValue);
                    hasValue = freeTextValue.length > 0;
                } else {
                    // SINGLE_SELECT / MULTI_SELECT: use the option field with IDs
                    const options = Array.isArray(item.option) ? item.option : (item.option ? [item.option] : []);
                    // Resolve each option value to a valid optionId.
                    // The model should return optionIds, but may sometimes return optionNames.
                    // We handle both by checking ID first, then falling back to name lookup.
                    const resolvedIds: string[] = [];
                    for (const opt of options) {
                        // Check if it's already a valid option ID
                        const byId = editableItem.masterOptions.find(o => o.medHistoryMasterOptionId === opt);
                        if (byId) {
                            resolvedIds.push(byId.medHistoryMasterOptionId);
                            continue;
                        }
                        // Fallback: match by option name (case-insensitive)
                        const byName = editableItem.masterOptions.find(o => o.name.toLowerCase() === opt.toLowerCase());
                        if (byName) {
                            resolvedIds.push(byName.medHistoryMasterOptionId);
                        } else {
                            logger.warn(`Medical History Transcription: Option "${opt}" not found for item "${editableItem.name}" (ID: ${editableItem.medicalHistoryMasterId})`);
                        }
                    }
                    if (resolvedIds.length > 0) {
                        editableItem.setValue(resolvedIds);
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
