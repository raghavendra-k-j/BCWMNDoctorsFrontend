import { ConfigDataTypeValues, extractConfigValue, type ConfigDataType, type ConfigItem } from "@/domain/configmgmt/models/config-mgmt-models";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { ConfigUpsertStore } from "./store";

type ConfigUpsertFormStoreProps = {
    upsertStore: ConfigUpsertStore;
}

// Data type option for select field
export type DataTypeOption = {
    value: ConfigDataType;
    label: string;
}

export class ConfigUpsertFormStore {

    readonly upsertStore: ConfigUpsertStore;
    readonly form = new FieldsController();

    configKey!: FieldState<string>;
    
    // Value fields for different data types
    stringValue!: FieldState<string>;
    numberValue!: FieldState<string>; // Keep as string for input, parse on save
    booleanValue!: FieldState<boolean>;
    jsonValue!: FieldState<string>;
    
    dataType!: FieldState<DataTypeOption | null>;
    configGroup!: FieldState<string>;

    constructor({ upsertStore }: ConfigUpsertFormStoreProps) {
        this.upsertStore = upsertStore;
        this.initFields();
    }

    private initFields(): void {
        this.configKey = this.form.field<string>("configKey", "", {
            validator: (value) => {
                if (!value || value.trim() === '') {
                    return 'Config key is required';
                }
                if (value.length > 60) {
                    return 'Config key must be at most 60 characters';
                }
                return null;
            },
        });

        // String value field
        this.stringValue = this.form.field<string>("stringValue", "", {
            validator: (value) => {
                if (this.selectedDataType !== 'STRING') return null;
                if (!value || value.trim() === '') {
                    return 'Value is required';
                }
                return null;
            },
        });

        // Number value field (stored as string for input)
        this.numberValue = this.form.field<string>("numberValue", "", {
            validator: (value) => {
                if (this.selectedDataType !== 'NUMBER') return null;
                if (!value || value.trim() === '') {
                    return 'Value is required';
                }
                const num = parseFloat(value);
                if (isNaN(num)) {
                    return 'Please enter a valid number';
                }
                return null;
            },
        });

        // Boolean value field
        this.booleanValue = this.form.field<boolean>("booleanValue", false, {});

        // JSON value field (for JSON and LIST types)
        this.jsonValue = this.form.field<string>("jsonValue", "", {
            validator: (value) => {
                const dataType = this.selectedDataType;
                if (dataType !== 'JSON' && dataType !== 'LIST') return null;
                if (!value || value.trim() === '') {
                    return 'Value is required';
                }
                try {
                    const parsed = JSON.parse(value);
                    if (dataType === 'LIST' && !Array.isArray(parsed)) {
                        return 'Value must be a JSON array';
                    }
                    if (dataType === 'JSON' && (Array.isArray(parsed) || typeof parsed !== 'object')) {
                        return 'Value must be a JSON object';
                    }
                } catch {
                    return 'Invalid JSON format';
                }
                return null;
            },
        });

        // Default to STRING type
        const defaultDataType: DataTypeOption = { value: 'STRING', label: 'String' };
        this.dataType = this.form.field<DataTypeOption | null>("dataType", defaultDataType, {
            validator: (value) => {
                if (!value) {
                    return 'Data type is required';
                }
                return null;
            },
        });

        this.configGroup = this.form.field<string>("configGroup", "", {});
    }

    get dataTypeOptions(): DataTypeOption[] {
        return ConfigDataTypeValues.map(value => ({
            value,
            label: this.getDataTypeLabel(value),
        }));
    }

    private getDataTypeLabel(dataType: ConfigDataType): string {
        switch (dataType) {
            case 'STRING': return 'String';
            case 'NUMBER': return 'Number';
            case 'BOOLEAN': return 'Boolean';
            case 'JSON': return 'JSON Object';
            case 'LIST': return 'List (Array)';
        }
    }

    /**
     * Get the currently selected data type value
     */
    get selectedDataType(): ConfigDataType {
        return this.dataType.value?.value ?? 'STRING';
    }

    populateFormData(config: ConfigItem): void {
        this.configKey.set(config.configKey);
        
        // Find the matching option for the data type
        const dataTypeOption = this.dataTypeOptions.find(opt => opt.value === config.dataType);
        this.dataType.set(dataTypeOption ?? null);
        
        this.configGroup.set(config.configGroup || "");
        
        // Populate the appropriate value field based on data type
        try {
            switch (config.dataType) {
                case 'STRING':
                    this.stringValue.set(extractConfigValue<string>(config));
                    break;
                case 'NUMBER':
                    this.numberValue.set(String(extractConfigValue<number>(config)));
                    break;
                case 'BOOLEAN':
                    this.booleanValue.set(extractConfigValue<boolean>(config));
                    break;
                case 'JSON':
                case 'LIST':
                    // For JSON/LIST, format nicely for display
                    const jsonData = extractConfigValue<unknown>(config);
                    this.jsonValue.set(JSON.stringify(jsonData, null, 2));
                    break;
            }
        } catch (error) {
            // If parsing fails, put the raw value in the appropriate field
            if (config.dataType === 'JSON' || config.dataType === 'LIST') {
                this.jsonValue.set(config.configValue);
            } else {
                this.stringValue.set(config.configValue);
            }
        }
    }

    /**
     * Get the properly formatted config value for saving (JSON string)
     */
    getFormattedValue(): string {
        const dataType = this.selectedDataType;

        switch (dataType) {
            case 'STRING':
                return JSON.stringify({ value: this.stringValue.value });
            case 'NUMBER':
                return JSON.stringify({ value: parseFloat(this.numberValue.value) });
            case 'BOOLEAN':
                return JSON.stringify({ value: this.booleanValue.value });
            case 'JSON':
            case 'LIST':
                // Already valid JSON, return as-is
                return this.jsonValue.value;
        }
    }

    /**
     * Validate all fields based on current data type
     */
    validateCurrentFields(): boolean {
        let isValid = true;
        
        // Always validate config key
        this.configKey.touch();
        if (this.configKey.errorMessage) isValid = false;
        
        // Validate data type
        this.dataType.touch();
        if (this.dataType.errorMessage) isValid = false;
        
        // Validate appropriate value field
        switch (this.selectedDataType) {
            case 'STRING':
                this.stringValue.touch();
                if (this.stringValue.errorMessage) isValid = false;
                break;
            case 'NUMBER':
                this.numberValue.touch();
                if (this.numberValue.errorMessage) isValid = false;
                break;
            case 'BOOLEAN':
                // Boolean is always valid
                break;
            case 'JSON':
            case 'LIST':
                this.jsonValue.touch();
                if (this.jsonValue.errorMessage) isValid = false;
                break;
        }
        
        return isValid;
    }
}
