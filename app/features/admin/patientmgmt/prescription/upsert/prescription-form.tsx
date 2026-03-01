import type { MedicineDurationUnitOption } from "@/domain/prescriptions/models/medicine-duration-unit";
import { getMedicineDurationUnitOptions, getMedicineIntakeTimingOptions } from "@/domain/prescriptions/services/prescription-service";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { FlexTextareaFormField } from "@/ui/components/textarea-field/flex-textarea-form-field";
import { digitsOnlyFormatter, sentenceTextFormatter } from "@/ui/input-formatters/base-formatters";
import { Observer } from "mobx-react-lite";
import { usePrescriptionMetaData } from "../metadata-context";
import type { MedicineIntakeTiming } from "../models";
import { EditingBanner } from "./editing-banner";
import { usePrescriptionUpsertStore } from "./upsert-store";

//#region UpsertPrescriptionFormWrapper
// Code Review: COMPLETED
export function UpsertPrescriptionFormWrapper() {
    const store = usePrescriptionUpsertStore();
    return (
        <Observer>
            {() => {
                const isEditingFromQueue = store.selectedQueueIndex !== null;
                return (
                    <div className="flex-1 overflow-y-auto flex flex-col">
                        {isEditingFromQueue && <EditingBanner />}
                        <UpsertPrescriptionFormFields />
                    </div>
                );
            }}
        </Observer>
    );
}
//#endregion

//#region UpsertPrescriptionFormFields
// Code Review: COMPLETED
export function UpsertPrescriptionFormFields() {
    const store = usePrescriptionUpsertStore();
    const formStore = store.formStore;
    const { t } = usePrescriptionMetaData();
    return (
        <div className="grid grid-cols-12 gap-4 p-6">

            {/* Medicine Name  */}
            <TextFormField
                id="input-medicine-name"
                label={t("fields.medicineName.label")}
                placeholder={t("fields.medicineName.placeholder")}
                field={formStore.medicineName}
                required
                className="col-span-12"
                inputFormatters={[sentenceTextFormatter()]}
            />

            {/* Dose */}
            <TextFormField
                id="input-dose"
                className="col-span-6"
                label={t("fields.dose.label")}
                placeholder={t("fields.dose.placeholder")}
                field={formStore.dose}
            />

            {/* Medicine Intake Timing */}
            <SelectFormField<MedicineIntakeTiming | null>
                id="input-medicine-intake-time"
                label={t("fields.medicineIntakeTime.label")}
                placeholder={t("fields.medicineIntakeTime.placeholder")}
                className="col-span-6"
                field={formStore.medicineIntakeTime}
                options={getMedicineIntakeTimingOptions()}
                optionValue={(opt) => opt != null ? opt.value : null}
                optionLabel={(opt) => opt != null ? opt.label : null}
            />

            {/* Frequency */}
            <TextFormField
                id="input-frequency"
                label={t("fields.frequency.label")}
                className="col-span-6"
                placeholder={t("fields.frequency.placeholder")}
                field={formStore.frequency}
            />

            {/* Duration */}
            <TextFormField
                id="input-duration"
                label={t("fields.duration.label")}
                placeholder={t("fields.duration.placeholder")}
                field={formStore.duration}
                className="col-span-3"
                inputFormatters={[digitsOnlyFormatter()]}
            />

            {/* Duration Unit */}
            <SelectFormField<MedicineDurationUnitOption | null>
                id="input-duration-unit"
                label={t("fields.durationUnit.label")}
                placeholder={t("fields.durationUnit.placeholder")}
                field={formStore.durationUnit}
                className="col-span-3"
                options={getMedicineDurationUnitOptions()}
                optionValue={(opt) => opt != null ? opt.value : null}
                optionLabel={(opt) => opt != null ? opt.label : null}
            />

            {/* Instructions */}
            <FlexTextareaFormField
                id="input-instructions"
                label={t("fields.instructions.label")}
                placeholder={t("fields.instructions.placeholder")}
                className="col-span-12"
                field={formStore.instructions}
                rows={2}
                inputFormatters={[sentenceTextFormatter()]}
            />
        </div>
    );
}
//#endregion
