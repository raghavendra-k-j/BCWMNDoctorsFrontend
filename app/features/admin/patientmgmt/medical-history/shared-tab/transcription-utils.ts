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
    remove: z.boolean().optional().default(false).catch(false),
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
    items: z.array(MedicalHistoryTranscriptionItemSchema),
});

export type MedicalHistoryTranscriptionResponse = z.infer<typeof MedicalHistoryTranscriptionResponseSchema>;

export type MedicalHistoryTranscriptionApplyResult =
    | {
        status: "applied";
        clearExistingData: boolean;
        itemCount: number;
    }
    | {
        status: "no_change";
        clearExistingData: boolean;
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

    const prompt = `
Extract structured medical-history updates from doctor dictation.

MASTER_DATA: ${masterDataString}
CURRENT_STATE: ${currentStateString}

Visible supporting fields: ${visibleFields || "default visible fields only"}
CURRENT_STATE items have data already; "option" contains selected option names for reference only.

Return JSON only:
{
  "noVoiceDetected": false,
  "contentMismatch": false,
  "clearExistingData": false,
  "items": [
    {
      "id": "master data id",
      "remove": false,
      "option": ["optionId"] | null,
      "unspecifiedOption": null | "" | "spoken subtype",
      "textValue": "string | null",
      "since": "string | null",
      "isRisk": true | false | null,
      "notes": "string | null",
      "planOfManagement": "string | null"
    }
  ]
}

RULES:
1. Return only items changed by this dictation. If nothing changes, return empty items array.
2. Set clearExistingData: true only if the doctor explicitly says clear/reset/replace all/start fresh for this section.
3. Include only explicitly mentioned conditions. Never infer or assume new ones.
4. SINGLE_SELECT / MULTI_SELECT: use optionId(s) from MASTER_DATA, never option names.
   FREE_TEXT: populate textValue only, set option: null.
5. If an existing item's condition/text is unchanged and only supporting fields are updated, option/textValue may be null.
6. Set remove: true only when the doctor explicitly says to remove/delete/clear that specific existing item.
   - When remove is true, leave option, textValue, since, isRisk, notes, and planOfManagement as null.
   - Do not use remove for section-wide reset commands; use clearExistingData instead.
7. unspecifiedOption - populate only when option is null:
   - Condition matched a valid master item with a subtype selected => null
   - Condition matched but no subtype was spoken => ""
   - Subtype was spoken but does not exist in master data => the exact spoken subtype string
8. Set any field not updated by this dictation to null.
9. Map supporting fields by meaning without requiring explicit labels:
   - "since 2018" / "for the past 3 years" => since
   - "high risk" / "marked as risk" => isRisk: true
   - "no longer a risk" => isRisk: false

NOTES vs PLAN OF MANAGEMENT (when the doctor does not label them explicitly):
- notes: observational or descriptive content - symptoms, history, findings, measurements, background context.
- planOfManagement: action-oriented content - treatments, prescriptions, referrals, follow-ups, lifestyle or dietary advice given by the doctor.
- A single dictated sentence may contain both; split it and place each part in the correct field.
- If the inferred target field is not visible, place the content in whichever of the two is visible. If neither is visible, discard.

Examples:
- "diabetes type 2" => option: ["2"], unspecifiedOption: null
- "diabetes" => option: null, unspecifiedOption: ""
- "diabetes borderline" => option: null, unspecifiedOption: "borderline"
- "patient has had this since 2019, review bloods in 6 weeks" =>
    notes: "Patient has had this condition since 2019.", planOfManagement: "Review bloods in 6 weeks."
- "on metformin, last HbA1c was elevated" =>
    notes: "Last HbA1c was elevated.", planOfManagement: "On metformin."
- "remove diabetes from past history" =>
    remove: true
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
            unresolvedVoiceOption: item.unresolvedVoiceOption,
            isVoiceFlaggedVisible: item.isVoiceFlaggedVisible,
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

                if (item.remove) {
                    editableItem.clearData();
                    continue;
                }

                let hasValue = false;
                let hasUnresolvedOption = false;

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
                    hasUnresolvedOption = item.unspecifiedOption !== undefined && item.unspecifiedOption !== null;
                    if (!hasValue && hasUnresolvedOption) {
                        editableItem.markAsVoiceFlaggedVisible();
                        editableItem.setUnresolvedVoiceOption(item.unspecifiedOption ?? null);
                    } else {
                        editableItem.setUnresolvedVoiceOption(null);
                    }
                }

                if (!hasValue && !hasUnresolvedOption) {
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
            itemCount: responseData.items.length,
        };
    } catch (error) {
        logger.error("Medical History Transcription: Failed to apply transcription", error);
        showApplyTranscriptionError(error);
        return { status: "error" };
    }
}
//#endregion


