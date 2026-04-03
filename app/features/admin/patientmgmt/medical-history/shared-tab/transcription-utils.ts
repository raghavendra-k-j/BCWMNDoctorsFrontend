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

    const visibleFields = [
        columnConfig.showSinceColumn ? `"since"${columnConfig.sinceLabel ? ` (${columnConfig.sinceLabel})` : ""}` : null,
        columnConfig.showRiskColumn ? `"isRisk" (Risk)` : null,
        columnConfig.showNotesColumn ? `"notes" (Notes)` : null,
        columnConfig.showPlanOfManagementColumn ? `"planOfManagement" (Plan of Management)` : null,
    ].filter(Boolean).join(", ");

    const prompt =  `
Extract structured medical-history updates from doctor dictation.

MASTER_DATA:
${masterDataString}

CURRENT_STATE:
${currentStateString}

Notes:
- CURRENT_STATE contains only items that already have data.
- In CURRENT_STATE, "option" contains selected option names only for reference.
- Only visible supporting fields may be populated: ${visibleFields || "default visible fields only"}.

Return JSON only:
{
  "clearExistingData": false,
  "noVoiceDetected": false,
  "items": [
    {
      "id": "master data id",
      "option": ["optionId"] or null,
      "unspecifiedOption": null | "" | "spoken subtype",
      "textValue": "string or null",
      "since": "string or null",
      "isRisk": true | false | null,
      "notes": "string or null",
      "planOfManagement": "string or null"
    }
  ]
}

Rules:
1. Use MASTER_DATA and CURRENT_STATE together.
2. Return only items changed by this dictation.
3. If nothing changes, return:
   {"clearExistingData": false, "noVoiceDetected": false, "items": []}
4. If audio is empty, silent, or too unclear for a reliable update, return:
   {"clearExistingData": false, "noVoiceDetected": true, "items": []}
5. Set "clearExistingData": true only when the doctor clearly asks to clear, replace, reset, remove all, or start fresh for this section.
6. Include only explicitly mentioned conditions or updates. Do not infer new conditions.
7. For SINGLE_SELECT and MULTI_SELECT:
   - use optionId values, not names
   - single select => ["id"]
   - multi select => ["id1", "id2"]
8. For FREE_TEXT:
   - use "textValue"
   - set "option": null
9. If an existing item keeps the same selected condition/text and only supporting fields change, "option" or "textValue" may be null.
10. Populate "unspecifiedOption" only when "option" is null:
   - matched valid item/subtype -> null
   - condition mentioned but subtype not spoken -> ""
   - spoken subtype not present in master data -> exact spoken subtype
11. Fields not updated by the dictation must be null.
12. Do not require spoken field labels. If the dictation clearly implies a visible supporting field, map it by meaning:
   - example: "diabetes from 2018" => "since": "2018"
   - example: "high risk diabetes" => "isRisk": true
   - example: "condition + doctor advice/recommendation/follow-up/treatment plan" => map that advice to "planOfManagement"

Examples:
- "diabetes type 2" => option: ["2"], unspecifiedOption: null
- "diabetes" => option: null, unspecifiedOption: ""
- "diabetes borderline" => option: null, unspecifiedOption: "borderline"
`.trim();
    logger.debug("Prompt:", prompt);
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
