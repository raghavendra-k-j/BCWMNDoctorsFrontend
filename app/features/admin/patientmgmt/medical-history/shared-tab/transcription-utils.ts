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
};

export type MasterDataPromptJson = {
    id: string;
    name: string;
    inputType: string;
    options: MasterDataPromptOptionJson[];
};

export type CurrentStatePromptJson = {
    id: string;
    option?: string[];
    textValue?: string;
    since?: string;
    isRisk?: true;
    notes?: string;
    planOfManagement?: string;
};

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

export const MedicalHistoryTranscriptionResponseSchema = z.object({
    clearExistingData: z.boolean().optional().default(false),
    noVoiceDetected: z.boolean().optional().default(false),
    items: z.array(MedicalHistoryTranscriptionItemSchema),
});

export type MedicalHistoryTranscriptionResponse = z.infer<typeof MedicalHistoryTranscriptionResponseSchema>;

export type MedicalHistoryTranscriptionApplyResult =
    | {
        status: "applied";
        clearExistingData: boolean;
        noVoiceDetected: boolean;
        itemCount: number;
    }
    | {
        status: "no_change";
        clearExistingData: boolean;
        noVoiceDetected: boolean;
        itemCount: number;
    }
    | {
        status: "error";
    };
//#endregion

//#region Prompt Building
function buildMasterDataPrompt(editableData: MedicalHistoryEditable[]): string {
    const json: MasterDataPromptJson[] = editableData.map((item) => ({
        id: item.medicalHistoryMasterId,
        name: item.name,
        inputType: item.inputType,
        options: item.masterOptions.map((option) => ({
            optionId: option.medHistoryMasterOptionId,
            optionName: option.name,
        })),
    }));
    return JSON.stringify(json);
}

function buildCurrentStatePrompt(editableData: MedicalHistoryEditable[]): string {
    const json: CurrentStatePromptJson[] = editableData
        .filter((item) => item.isSelected)
        .map((item) => {
            const currentStateItem: CurrentStatePromptJson = {
                id: item.medicalHistoryMasterId,
            };

            if (item.inputType !== MedicalHistoryInputType.FREE_TEXT) {
                const selectedOptionNames = item.selectedOptionIds
                    .map((selectedOptionId) => {
                        const matchedOption = item.masterOptions.find(
                            (option) => option.medHistoryMasterOptionId === selectedOptionId
                        );
                        return matchedOption?.name ?? null;
                    })
                    .filter((optionName): optionName is string => optionName != null);

                if (selectedOptionNames.length > 0) {
                    currentStateItem.option = selectedOptionNames;
                }
            }

            const trimmedTextValue = item.textValue.trim();
            if (trimmedTextValue) {
                currentStateItem.textValue = trimmedTextValue;
            }

            const trimmedSince = item.since.trim();
            if (trimmedSince) {
                currentStateItem.since = trimmedSince;
            }

            if (item.isRisk.isTrue) {
                currentStateItem.isRisk = true;
            }

            const trimmedNotes = item.notes.trim();
            if (trimmedNotes) {
                currentStateItem.notes = trimmedNotes;
            }

            const trimmedPlanOfManagement = item.planOfManagement.trim();
            if (trimmedPlanOfManagement) {
                currentStateItem.planOfManagement = trimmedPlanOfManagement;
            }

            return currentStateItem;
        });

    return JSON.stringify(json);
}

export function buildTranscriptionPrompt(editableData: MedicalHistoryEditable[], columnConfig: ColumnConfig): string {
    const masterDataString = buildMasterDataPrompt(editableData);
    const currentStateString = buildCurrentStatePrompt(editableData);
    const labelMappings = [
        columnConfig.showSinceColumn ? `- since -> label: "${columnConfig.sinceLabel || "Since"}"` : null,
        columnConfig.showNotesColumn ? `- notes -> label: "Notes"` : null,
        columnConfig.showRiskColumn ? `- isRisk -> label: "Risk"` : null,
        columnConfig.showPlanOfManagementColumn ? `- planOfManagement -> label: "Plan of Management"` : null,
    ].filter(Boolean).join("\n");

    const prompt = `
# Task
Extract medical history items from doctor's dictation into structured JSON using the master data and current state below.

# Master Data
${masterDataString}

# Current State
${currentStateString}

Current State includes only items that already have data in this section.
- "id" maps to the master data item id
- "option" contains the currently selected option names for reference only
- supporting fields appear only when they already have values

# Output Format
\`\`\`json
{
  "clearExistingData": false,
  "noVoiceDetected": false,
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
1. Use Current State as the existing data already filled in this section.
2. Return only the items that should change because of this dictation.
3. If the dictation does not change the Current State, return "clearExistingData": false, "noVoiceDetected": false, and "items": [].
4. If no voice is detected, the recording is empty or silent, or the dictation is too unclear to extract a usable medical-history update, do not assume anything. Return "clearExistingData": false, "noVoiceDetected": true, and "items": [].
5. Otherwise, set "noVoiceDetected": false.
6. "clearExistingData" -> true only if doctor explicitly says to clear, remove, replace, reset, or start fresh with all data in this section.
7. Only include conditions explicitly mentioned in the dictation.
8. For new SINGLE_SELECT or MULTI_SELECT items, populate "option" with optionId values, not names.
9. For existing SINGLE_SELECT or MULTI_SELECT items already present in Current State, "option" may be null when the selected condition stays the same and only supporting fields such as since, risk, notes, or planOfManagement are changing.
10. For new FREE_TEXT items, populate "textValue" with spoken text and set "option": null.
11. For existing FREE_TEXT items already present in Current State, "textValue" may be null when the existing text should stay as it is and only supporting fields are changing.
12. Single-select uses one-element array: ["optionId"]. Multi-select uses ["id1", "id2"].
13. "unspecifiedOption" is only populated when "option" is null:
   - matched valid master data -> unspecifiedOption: null
   - condition mentioned but no subtype spoken -> unspecifiedOption: ""
   - subtype spoken but not in master data -> unspecifiedOption: "exact words spoken"
14. Fields not mentioned should be returned as null.

# Spoken Field Labels
${labelMappings || "- All fields use default labels"}

# Examples

| Dictation | "option" | "unspecifiedOption" |
|---|---|---|
| "diabetes type 2" | ["2"] | null |
| "diabetes" | null | "" |
| "diabetes borderline" | null | "borderline" |
| Current State has diabetes, and dictation says "diabetes has risk" | null | null |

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

//#region Apply Helpers
function getEditableDataSnapshot(editableData: MedicalHistoryEditable[]): string {
    return JSON.stringify(
        editableData.map((item) => ({
            medicalHistoryMasterId: item.medicalHistoryMasterId,
            selectedOptionIds: [...item.selectedOptionIds],
            textValue: item.textValue,
            since: item.since,
            isRisk: item.isRisk.value,
            notes: item.notes,
            planOfManagement: item.planOfManagement,
        }))
    );
}

function resolveOptionIds(editableItem: MedicalHistoryEditable, options: string[]): string[] {
    const resolvedIds: string[] = [];

    for (const option of options) {
        const byId = editableItem.masterOptions.find(
            (masterOption) => masterOption.medHistoryMasterOptionId === option
        );
        if (byId) {
            resolvedIds.push(byId.medHistoryMasterOptionId);
            continue;
        }

        const byName = editableItem.masterOptions.find(
            (masterOption) => masterOption.name.toLowerCase() === option.toLowerCase()
        );
        if (byName) {
            resolvedIds.push(byName.medHistoryMasterOptionId);
            continue;
        }

        logger.warn(
            `Medical History Transcription: Option "${option}" not found for item "${editableItem.name}" (ID: ${editableItem.medicalHistoryMasterId})`
        );
    }

    return resolvedIds;
}
//#endregion

//#region Orchestrator
export function handleTranscriptionResult(
    data: TranscribeResult,
    editableData: MedicalHistoryEditable[],
    columnConfig: ColumnConfig
): MedicalHistoryTranscriptionApplyResult {
    logger.debug("Medical History Transcription Result", data.data);

    try {
        const beforeSnapshot = getEditableDataSnapshot(editableData);
        const responseData = MedicalHistoryTranscriptionResponseSchema.parse(data.data);

        runInAction(() => {
            if (responseData.clearExistingData) {
                for (const item of editableData) {
                    item.setValue(item.inputType === MedicalHistoryInputType.MULTI_SELECT ? [] : "");
                    item.setSince("");
                    item.setNotes("");
                    item.setPlanOfManagement("");
                    if (item.isRisk.isTrue) {
                        item.toggleRisk();
                    }
                }
                logger.debug("Medical History Transcription: Cleared existing data");
            }

            for (const item of responseData.items) {
                const editableItem = editableData.find(
                    (editable) => editable.medicalHistoryMasterId === item.id
                );

                if (!editableItem) {
                    logger.warn(
                        `Medical History Transcription: Could not find editable item for ID: ${item.id}`
                    );
                    continue;
                }

                let hasValue = false;

                if (editableItem.inputType === MedicalHistoryInputType.FREE_TEXT) {
                    if (item.textValue != null) {
                        editableItem.setValue(item.textValue);
                    }
                    hasValue = editableItem.textValue.trim().length > 0;
                } else {
                    const rawOptions = item.option == null
                        ? null
                        : Array.isArray(item.option)
                            ? item.option
                            : [item.option];

                    if (rawOptions != null && rawOptions.length > 0) {
                        const resolvedIds = resolveOptionIds(editableItem, rawOptions);
                        if (resolvedIds.length > 0) {
                            editableItem.setValue(resolvedIds);
                        }
                    }

                    hasValue = editableItem.selectedOptionIds.length > 0;
                }

                if (!hasValue) {
                    continue;
                }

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

        const afterSnapshot = getEditableDataSnapshot(editableData);
        if (beforeSnapshot === afterSnapshot) {
            logger.debug(
                `Medical History Transcription: completed with no effective changes (items: ${responseData.items.length}, clearExistingData: ${responseData.clearExistingData})`
            );
            return {
                status: "no_change",
                clearExistingData: responseData.clearExistingData,
                noVoiceDetected: responseData.noVoiceDetected,
                itemCount: responseData.items.length,
            };
        }

        logger.debug(
            `Medical History Transcription: Successfully applied ${responseData.items.length} items from transcription (clearExistingData: ${responseData.clearExistingData})`
        );
        showApplyTranscriptionSuccess();

        return {
            status: "applied",
            clearExistingData: responseData.clearExistingData,
            noVoiceDetected: responseData.noVoiceDetected,
            itemCount: responseData.items.length,
        };
    } catch (error) {
        logger.error("Medical History Transcription: Failed to apply transcription", error);
        showApplyTranscriptionError(error);
        return { status: "error" };
    }
}
//#endregion
