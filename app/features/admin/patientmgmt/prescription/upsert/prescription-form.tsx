import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { sentenceTextFormatter } from "@/ui/input-formatters/base-formatters";
import { Observer } from "mobx-react-lite";
import { usePrescriptionMetaData } from "../metadata-context";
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
                maxLength={formStore.upsertPolicy.medicineNameMaxLength}
            />

            {/* Dose */}
            <TextFormField
                id="input-dose"
                className="col-span-12"
                label={t("fields.dose.label")}
                placeholder={t("fields.dose.placeholder")}
                field={formStore.dose}
                maxLength={formStore.upsertPolicy.doseMaxLength}
            />

            {/* Frequency */}
            <TextFormField
                id="input-frequency"
                label={t("fields.frequency.label")}
                className="col-span-12"
                placeholder={t("fields.frequency.placeholder")}
                field={formStore.frequency}
                maxLength={formStore.upsertPolicy.frequencyMaxLength}
            />
        </div>
    );
}
//#endregion
