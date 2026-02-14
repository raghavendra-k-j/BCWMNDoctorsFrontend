import type { ColumnConfig } from "./column-config";

export interface OutputFieldConfig {
    name: string;
    description: string;
    required: boolean;
    isArray?: boolean;
}

/**
 * Dynamically builds the output field list based on column configuration.
 * Only includes fields that are actually shown in the UI for that category.
 */
export function buildOutputFormatFromColumnConfig(columnConfig: ColumnConfig): OutputFieldConfig[] {
    const fields: OutputFieldConfig[] = [];

    // Always include id (required)
    fields.push({ name: "id", description: "must match exactly one of the IDs from Master Data above", required: true });

    // Option is optional - can be empty array
    fields.push({ name: "option", description: "selected option(s) from the item's options list (use empty array [] if not mentioned)", required: false, isArray: true });

    // Conditionally include fields based on column config
    if (columnConfig.showSinceColumn) {
        fields.push({
            name: "since",
            description: columnConfig.sinceLabel ? `${columnConfig.sinceLabel} (e.g., '2020', '2 years')` : "year or duration (e.g., '2020', '2 years')",
            required: false
        });
    }

    if (columnConfig.showRiskColumn) {
        fields.push({
            name: "isRisk",
            description: "boolean (true if this is a risk factor)",
            required: false
        });
    }

    if (columnConfig.showNotesColumn) {
        fields.push({
            name: "notes",
            description: "additional details or notes",
            required: false
        });
    }

    if (columnConfig.showPlanOfManagementColumn) {
        fields.push({
            name: "planOfManagement",
            description: "treatment plan or management approach",
            required: false
        });
    }

    return fields;
}

/**
 * Generates the output format section of the transcription prompt.
 * Includes field descriptions and rules for the AI model.
 */
export function buildOutputFormatPrompt(columnConfig: ColumnConfig): string {
    const fields = buildOutputFormatFromColumnConfig(columnConfig);

    let prompt = `# Output Format:\n\n`;
    prompt += `Extract only the items explicitly mentioned in the doctor's dictation.\n\n`;
    prompt += `For each mentioned item, provide the following fields:\n\n`;

    fields.forEach(field => {
        const req = field.required ? "(required)" : "(optional)";
        const arrayDesc = field.isArray ? " - return as array, e.g., [\"option1\"] or [] if not mentioned" : "";
        prompt += `- ${field.name}: ${field.description} ${req}${arrayDesc}\n`;
    });

    prompt += `\n# Rules:\n`;
    prompt += `1. The "id" field MUST match exactly one of the IDs from Master Data\n`;
    prompt += `2. The "option" field MUST be one of the values from the item's options list\n`;
    prompt += `3. For multi-select items, return options as array: [\"option1\", \"option2\"]\n`;
    prompt += `4. For single-select items, return as array with one element: [\"option1\"]\n`;
    prompt += `5. If option is not mentioned, return empty array: []\n`;
    prompt += `6. Only include items that were explicitly mentioned\n`;

    return prompt;
}

/**
 * Builds an example JSON response based on the column configuration.
 * This helps the AI model understand the expected output format.
 */
export function buildExampleResponse(columnConfig: ColumnConfig, sampleItem: { id: string; option: string; isMultiSelect: boolean }): string {
    const fields = buildOutputFormatFromColumnConfig(columnConfig);

    let example = "{\n";
    example += "  \"data\": [\n";
    example += "    {\n";

    fields.forEach((field, index) => {
        let value = "";
        switch (field.name) {
            case "id":
                value = `"${sampleItem.id}"`;
                break;
            case "option":
                // Show array format based on whether it's multi-select
                if (sampleItem.isMultiSelect) {
                    value = `["${sampleItem.option}", "anotherOption"]`;
                } else {
                    value = `["${sampleItem.option}"]`;
                }
                break;
            case "since":
                value = `"2020"`;
                break;
            case "isRisk":
                value = "true";
                break;
            case "notes":
                value = `"patient notes"`;
                break;
            case "planOfManagement":
                value = `"treatment plan"`;
                break;
        }
        example += `      "${field.name}": ${value}`;
        if (index < fields.length - 1) {
            example += ",";
        }
        example += "\n";
    });

    example += "    }\n";
    example += "  ]\n";
    example += "}";

    return example;
}
