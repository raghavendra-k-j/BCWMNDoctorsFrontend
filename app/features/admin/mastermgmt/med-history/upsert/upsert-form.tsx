import { MedicalHistoryCategory } from "@/domain/medical-history/models/med-history-category";
import { MedicalHistoryInputType } from "@/domain/medical-history/models/med-history-input-type";
import { NoOptionPosition } from "@/domain/medical-history/models/no-option-position";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { CheckFormField } from "@/ui/components/check-field/check-form-field";
import { digitsOnlyFormatter } from "@/ui/input-formatters";
import { Observer } from "mobx-react-lite";
import { useMedHistoryUpsertStore } from "./upsert-store";


//region Form Fields
export function UpsertFormFields() {
    const store = useMedHistoryUpsertStore();
    return (
        <div className="grid grid-cols-1 gap-4">

            {/* Category & Input Type Row */}
            <div className="grid grid-cols-2 gap-4">
                {/* Category */}
                <SelectFormField<MedicalHistoryCategory>
                    id="upsert-category"
                    label="Category"
                    placeholder="Select category"
                    field={store.category}
                    options={MedicalHistoryCategory.values}
                    optionValue={(c) => c.value}
                    optionLabel={(c) => c.label}
                    required
                />

                {/* Input Type */}
                <SelectFormField<MedicalHistoryInputType>
                    id="upsert-input-type"
                    label="Input Type"
                    placeholder="Select input type"
                    field={store.inputType}
                    options={Object.values(MedicalHistoryInputType)}
                    optionValue={(t) => t}
                    optionLabel={(t) => inputTypeLabel(t)}
                    required
                />
            </div>

            {/* Name */}
            <TextFormField
                id="upsert-name"
                label="Name"
                placeholder="Enter name"
                field={store.name}
                required
            />

            {/* Display Default & Active Row */}
            <div className="flex items-center gap-6">
                <CheckFormField
                    id="upsert-display-default"
                    label="Display by Default"
                    field={store.displayDefault}
                />
                <Observer>
                    {() => store.isEdit ? (
                        <CheckFormField
                            id="upsert-is-active"
                            label="Active"
                            field={store.isActive}
                        />
                    ) : null}
                </Observer>
            </div>

            {/* Display Order */}
            <TextFormField
                id="upsert-display-order"
                label="Display Order"
                placeholder="Enter display order"
                field={store.displayOrder}
                required
                inputFormatters={[digitsOnlyFormatter()]}
            />

            {/* No Option Label & Position — only for select types */}
            <Observer>
                {() => store.showOptions ? (
                    <div className="grid grid-cols-2 gap-4">
                        <TextFormField
                            id="upsert-no-option-label"
                            label="Clear Option Label"
                            placeholder="e.g. No, Nil, None, N/A"
                            field={store.noOptionLabel}
                            tooltip="Text shown as the option to clear the current selection. e.g. No, Nil, None"
                        />
                        <SelectFormField<NoOptionPosition>
                            id="upsert-no-option-position"
                            label="Clear Option Position"
                            field={store.noOptionPosition}
                            options={Object.values(NoOptionPosition)}
                            optionValue={(p) => p}
                            optionLabel={(p) => p === NoOptionPosition.TOP ? "Top" : "Bottom"}
                        />
                    </div>
                ) : null}
            </Observer>

        </div>
    );
}
//endregion


//region Helpers
function inputTypeLabel(type: MedicalHistoryInputType): string {
    switch (type) {
        case MedicalHistoryInputType.SINGLE_SELECT: return "Single Select";
        case MedicalHistoryInputType.MULTI_SELECT: return "Multi Select";
        case MedicalHistoryInputType.FREE_TEXT: return "Free Text";
    }
}
//endregion
