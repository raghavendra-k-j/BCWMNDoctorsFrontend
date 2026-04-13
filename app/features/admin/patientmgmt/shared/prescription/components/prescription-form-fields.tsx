import { TextFormField } from '@/ui/components/text-field/text-form-field'
import { SelectFormField } from '@/ui/components/select-field/select-form-field'
import { TextareaFormField } from '@/ui/components/textarea-field/textarea-form-field'
import { alphanumericFormatter, digitsOnlyFormatter, lengthLimitingFormatter } from '@/ui/input-formatters'
import type { PrescriptionStore } from '../prescription-store'
import { PRESCRIPTION_MAX_DURATION_VALUE } from '@/domain/common/const/textarea-const'
import { decimalNumberFormatter } from '@/ui/input-formatters/base-formatters'
import { DurationUnit } from '@/domain/common/models/gyanerecord'

interface PrescriptionFormFieldsProps {
    store: PrescriptionStore;
    isLoading: boolean;
    t: any;
}

export function PrescriptionFormFields({ store, isLoading, t }: PrescriptionFormFieldsProps) {
    const f = store.prescriptionModalFields
    return (
        <div className="grid grid-cols-12 gap-4">
            {f.medicineName && (
                <div className="col-span-12">
                    <TextFormField
                        id="input-medicine-name"
                        label={t('modal.fields.medicine.name')}
                        placeholder={t('modal.placeholders.medicine.name')}
                        field={f.medicineName}
                        disabled={isLoading}
                        required
                        maxLength={200}
                    />
                </div>
            )}
            {f.dose && (
                <div className="col-span-6">
                    <TextFormField
                        id="input-dose"
                        label={t('modal.fields.dose')}
                        placeholder={t('modal.placeholders.dose')}
                        field={f.dose}
                        disabled={isLoading}
                        inputFormatters={[alphanumericFormatter()]}
                        maxLength={100}
                    />
                </div>
            )}
            {f.routeOfAdministration && (
                <div className="col-span-6">
                    <SelectFormField
                        id="input-route-of-administration"
                        label="Route of administration"
                        placeholder="Select..."
                        field={f.routeOfAdministration as any}
                        options={['Oral', 'Sublingual', 'Intramuscular', 'Intravenous', 'Subcutaneous', 'Vaginal', 'Intravaginal (gel/cream)', 'Intracervical', 'Intrauterine', 'Rectal', 'Topical', 'Intranasal', 'Inhalation']}
                        optionValue={(v: string) => v}
                        optionLabel={(v: string) => v}
                        disabled={isLoading}
                    />
                </div>
            )}
            {f.medIntakeTiming && (
                <div className="col-span-6">
                    <SelectFormField
                        id="input-medicine-timing"
                        label={t('modal.fields.timing')}
                        placeholder={t('modal.placeholders.timing')}
                        field={f.medIntakeTiming as any}
                        options={['Before Meal', 'After Meal', 'With Meal', 'Empty Stomach', 'Anytime']}
                        optionValue={(v: string) => v}
                        optionLabel={(v: string) => v}
                        disabled={isLoading}
                    />
                </div>
            )}
            {f.frequency && (
                <div className="col-span-6">
                    <TextFormField
                        id="input-frequency"
                        label={t('modal.fields.frequency')}
                        placeholder="eg., 1-0-1 or 1-0-0"
                        field={f.frequency}
                        disabled={isLoading}
                        inputFormatters={[lengthLimitingFormatter(10)]}
                        list="frequency-options"
                    />
                    <datalist id="frequency-options">
                        <option value="1-1-1-1" />
                        <option value="1-1-0-1" />
                        <option value="1-0-1-1" />
                        <option value="1-0-0-1" />
                        <option value="1-0-1-0" />
                        <option value="1-1-0-0" />
                        <option value="0-1-1-0" />
                        <option value="0-0-1-1" />
                        <option value="1-0-0-0" />
                        <option value="0-0-0-1" />
                    </datalist>
                </div>
            )}
            {f.durationValue && f.durationUnit && (
                <div className="col-span-6">
                    <div className="grid grid-cols-12 gap-2">
                        <div className="col-span-8">
                            <TextFormField
                                id="input-duration-value"
                                label={t('modal.fields.duration')}
                                placeholder={t('modal.placeholders.duration')}
                                field={f.durationValue}
                                disabled={isLoading}
                                inputFormatters={[decimalNumberFormatter()]}
                                maxLength={PRESCRIPTION_MAX_DURATION_VALUE}

                            />
                        </div>
                        <div className="col-span-4">
                            <SelectFormField
                                id="input-duration-unit"
                                label={t('modal.fields.unit')}
                                placeholder={t('modal.placeholders.unit')}
                                field={f.durationUnit as any}
                                options={DurationUnit.getValues()}
                                optionValue={(v) => v}
                                optionLabel={(v) => v}
                                disabled={isLoading}
                                onValueChange={() => f.durationValue?.validate()}
                            />
                        </div>
                    </div>
                </div>
            )}
            {f.instructions && (
                <div className="col-span-12">
                    <TextareaFormField
                        id="input-instructions"
                        label={t('modal.fields.instructions')}
                        placeholder={t('modal.placeholders.instructions')}
                        field={f.instructions}
                        rows={3}
                        disabled={isLoading}
                        maxLength={500}
                        showCharacterCount={true}
                    />
                </div>
            )}
        </div>
    )
}
