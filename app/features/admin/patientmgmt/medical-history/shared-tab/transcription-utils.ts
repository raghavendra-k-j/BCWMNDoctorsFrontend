import { logger } from "@/core/utils/logger";
import type { TranscribeResult } from "@/features/transcribe";
import { runInAction } from "mobx";
import type { MedicalHistoryEditable } from "../medical-history-editable";
import type { ColumnConfig } from "./column-config";
import { buildExampleResponse, buildOutputFormatPrompt } from "./utils";

//#region Types
export type MasterDataPromptJson = {
    id: string;
    name: string;
    options: string[];
    isMultiSelect: boolean;
}

export interface TranscribedMedicalHistoryItem {
    id: string;
    option: string | string[];
    since?: string;
    isRisk?: boolean;
    notes?: string;
    planOfManagement?: string;
}

export interface TranscribedMedicalHistoryData {
    data: TranscribedMedicalHistoryItem[];
}

//#endregion

//#region Prompt Building

function buildMasterDataPrompt(editableData: MedicalHistoryEditable[]): string {
    const json: MasterDataPromptJson[] = editableData.map((item) => ({
        id: item.medicalHistoryMasterId,
        name: item.name,
        options: item.options,
        isMultiSelect: item.inputType === "Multi Select"
    }));
    return JSON.stringify(json);
}

export function buildTranscriptionPrompt(editableData: MedicalHistoryEditable[], columnConfig: ColumnConfig): string {
    const masterDataString = buildMasterDataPrompt(editableData);
    const outputFormat = buildOutputFormatPrompt(columnConfig);

    let sampleItem = { id: "1", option: "Example", isMultiSelect: false };
    const firstValid = editableData.find(item => !item.isNoDataItem && item.options.length > 0);
    if (firstValid) {
        sampleItem = {
            id: firstValid.medicalHistoryMasterId,
            option: firstValid.options[0] || "Example",
            isMultiSelect: firstValid.inputType === "Multi Select"
        };
    }

    const example = buildExampleResponse(columnConfig, sampleItem);

    const prompt = `
# Master Data
${masterDataString}

${outputFormat}

# Example Response Format:
${example}
`;
    logger.debug("Transcription Prompt", prompt);
    return prompt;
}

//#endregion

//#region Parsing & Validation

function parseTranscriptionResult(data: TranscribeResult): TranscribedMedicalHistoryData | null {
    const text = data.data._text?.trim();
    if (!text) {
        logger.warn("Empty transcription result");
        return null;
    }

    try {
        let jsonStr = text;
        const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (jsonMatch) {
            jsonStr = jsonMatch[1].trim();
        }

        const parsed = JSON.parse(jsonStr);

        if (!parsed.data || !Array.isArray(parsed.data)) {
            logger.error("Invalid transcription structure: missing or invalid 'data' array");
            return null;
        }

        return parsed;
    } catch (error) {
        logger.error("Failed to parse transcription JSON", error);
        return null;
    }
}

function validateAndFilterItems(
    items: TranscribedMedicalHistoryItem[],
    editableData: MedicalHistoryEditable[]
): TranscribedMedicalHistoryItem[] {
    const validItems: TranscribedMedicalHistoryItem[] = [];
    const masterIds = new Set(editableData.map(item => item.medicalHistoryMasterId));

    for (const item of items) {
        if (!masterIds.has(item.id)) {
            logger.warn(`Skipping item with invalid ID: ${item.id}`);
            continue;
        }

        const editableItem = editableData.find(e => e.medicalHistoryMasterId === item.id);
        if (!editableItem) continue;

        const selectedOptions = Array.isArray(item.option) ? item.option : [item.option];
        const validOptions = selectedOptions.filter(opt => editableItem.options.includes(opt));

        validItems.push({ ...item, option: validOptions });
    }

    return validItems;
}

//#endregion

//#region Apply

function applyTranscriptionData(
    items: TranscribedMedicalHistoryItem[],
    editableData: MedicalHistoryEditable[],
    columnConfig: ColumnConfig
) {
    runInAction(() => {
        for (const item of items) {
            const editableItem = editableData.find(e => e.medicalHistoryMasterId === item.id);
            if (!editableItem) {
                logger.warn(`Could not find editable item for ID: ${item.id}`);
                continue;
            }

            // Apply selected options
            const options = Array.isArray(item.option) ? item.option : [item.option];
            if (options.length > 0) {
                editableItem.setSelectedOptions(options);
            } else if (item.option === "") {
                editableItem.setSelectedOptions([]);
            }

            // Only apply other fields if at least one option is selected
            if (editableItem.selectedOptions.length === 0) continue;

            if (item.since !== undefined && columnConfig.showSinceColumn) {
                editableItem.setSince(item.since);
            }

            if (item.isRisk !== undefined && columnConfig.showRiskColumn) {
                if (item.isRisk !== editableItem.isRisk.isTrue) {
                    editableItem.toggleRisk();
                }
            }

            if (item.notes !== undefined && columnConfig.showNotesColumn) {
                const current = editableItem.notes;
                editableItem.setNotes(current ? `${current}\n${item.notes}` : item.notes);
            }

            if (item.planOfManagement !== undefined && columnConfig.showPlanOfManagementColumn) {
                const current = editableItem.planOfManagement;
                editableItem.setPlanOfManagement(current ? `${current}\n${item.planOfManagement}` : item.planOfManagement);
            }
        }
    });
}

//#endregion

//#region Orchestrator

/**
 * Orchestrates the full transcription pipeline: parse → validate → apply.
 * Returns `true` if transcription was successfully applied.
 */
export function handleTranscriptionResult(
    data: TranscribeResult,
    editableData: MedicalHistoryEditable[],
    columnConfig: ColumnConfig
): boolean {
    logger.debug("Medical History Transcription Result", data.data);

    const parsedData = parseTranscriptionResult(data);
    if (!parsedData) {
        logger.warn("Failed to parse transcription result");
        return false;
    }

    const validItems = validateAndFilterItems(parsedData.data, editableData);
    if (validItems.length === 0) {
        logger.info("No valid items found in transcription");
        return false;
    }

    applyTranscriptionData(validItems, editableData, columnConfig);
    logger.info(`Successfully applied ${validItems.length} items from transcription`);
    return true;
}
//#endregion
