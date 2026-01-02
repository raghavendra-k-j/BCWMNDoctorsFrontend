import { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { MedicalHistoryUpsertStore } from '../upsert-store';
import { MedicalHistoryCategory, MedicalHistoryInputType } from '@/domain/admin/medical-history-master/models';
import { TextField } from '@/ui/components/text-field';
import { SelectField } from '@/ui/components/select-field';
import { Button } from '@/ui/components/button';
import { useMedicalHistoryStore } from '../context';
import { useTranslation } from 'react-i18next';
import { medicalHistoryNamespace, commonNamespace } from '@/i18n/namespaces';
import { Save, X } from 'lucide-react';
import { cn } from '@/ui/utils/cn';
import { RadioGroup, RadioGroupItem } from '@/ui/components/radio/radio-group';
import { Label } from '@/ui/components/label/label';
import { Field, FieldLabel, FieldDescription, FieldReqMark, FieldError } from '@/ui/components/field/field';
import { Observer } from 'mobx-react-lite';

export const MedicalHistoryUpsertView = observer(() => {
    const mainStore = useMedicalHistoryStore();
    const { t } = useTranslation([medicalHistoryNamespace, commonNamespace]);
    const [upsertStore] = useState(() => new MedicalHistoryUpsertStore(mainStore.upsertItemId));

    const handleSave = async () => {
        const success = await upsertStore.save();
        if (success) {
            mainStore.closeUpsertDrawer();
            mainStore.loadList();
        }
    };

    if (upsertStore.isLoading) {
        return <div className="p-12 flex justify-center items-center text-slate-500 font-medium">
            <div className="animate-pulse">{t('status.loading', { defaultValue: 'Loading...' })}</div>
        </div>;
    }

    return (
        <div className="flex flex-col h-full bg-slate-50/50">
            <div className="flex-1 p-6 space-y-6 overflow-y-auto">
                <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
                    <SelectField
                        label={t('master.table.category', { defaultValue: 'Category' })}
                        required
                        field={upsertStore.category}
                        options={[
                            { label: "Select category...", value: "__placeholder__" },
                            ...Object.values(MedicalHistoryCategory).map(c => ({ label: c, value: c }))
                        ]}
                        valueGetter={(v) => v || "__placeholder__"}
                        valueSetter={(v) => v === "__placeholder__" ? "" : v}
                        placeholder="Select category..."
                        className={cn("bg-slate-50/30", ((upsertStore.category.value as any) === "" || (upsertStore.category.value as any) === "__placeholder__") && "[&_button>span]:text-slate-400")}
                        optionRenderer={(opt) => (
                            <span className={opt.value === "__placeholder__" ? "text-slate-400" : ""}>{opt.label}</span>
                        )}
                    />

                    <TextField
                        label={t('master.table.display_name', { defaultValue: 'Display Name' })}
                        placeholder="e.g. Diabetes"
                        required
                        field={upsertStore.displayName}
                        className="bg-slate-50/30"
                    />

                    <SelectField
                        label={t('master.table.input_type', { defaultValue: 'Input Type' })}
                        required
                        field={upsertStore.inputType}
                        options={[
                            { label: "Select input type...", value: "__placeholder__" },
                            ...Object.values(MedicalHistoryInputType).map(t => ({ label: t, value: t }))
                        ]}
                        valueGetter={(v) => v || "__placeholder__"}
                        valueSetter={(v) => v === "__placeholder__" ? "" : v}
                        placeholder="Select input type..."
                        className={cn("bg-slate-50/30", ((upsertStore.inputType.value as any) === "" || (upsertStore.inputType.value as any) === "__placeholder__") && "[&_button>span]:text-slate-400")}
                        optionRenderer={(opt) => (
                            <span className={opt.value === "__placeholder__" ? "text-slate-400" : ""}>{opt.label}</span>
                        )}
                    />

                    {(upsertStore.inputType.value === MedicalHistoryInputType.SINGLE_SELECT ||
                        upsertStore.inputType.value === MedicalHistoryInputType.MULTI_SELECT) && (
                            <TextField
                                label={t('master.table.options', { defaultValue: 'Options' })}
                                placeholder="e.g. No, Yes, Sometimes"
                                field={upsertStore.options}
                                className="bg-slate-50/30"
                            />
                        )}

                    <div className="space-y-6 pt-2">
                        <Observer>
                            {() => (
                                <Field>
                                    <FieldLabel>
                                        {t('master.table.default', { defaultValue: 'Display Default' })}
                                        <FieldReqMark />
                                    </FieldLabel>
                                    <RadioGroup
                                        className="flex flex-row gap-6 py-2"
                                        value={upsertStore.displayDefault.value ? "yes" : "no"}
                                        onValueChange={(val) => upsertStore.displayDefault.set(val === "yes")}
                                    >
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="yes" id="default-yes" />
                                            <Label htmlFor="default-yes" className="font-normal cursor-pointer">
                                                {t('master.upsert.default_yes', { defaultValue: 'Yes - Display by default' })}
                                            </Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="no" id="default-no" />
                                            <Label htmlFor="default-no" className="font-normal cursor-pointer">
                                                {t('master.upsert.default_no', { defaultValue: 'No - Display on search' })}
                                            </Label>
                                        </div>
                                    </RadioGroup>
                                    <FieldDescription className="text-slate-400">
                                        {upsertStore.displayDefault.value
                                            ? t('master.upsert.default_yes_desc', { defaultValue: 'Will be displayed in medical history screen by default' })
                                            : t('master.upsert.default_no_desc', { defaultValue: 'Will be displayed only when searched for specific patient' })}
                                    </FieldDescription>
                                </Field>
                            )}
                        </Observer>

                        <TextField
                            label={t('master.table.order', { defaultValue: 'Display Order' })}
                            type="number"
                            required
                            field={upsertStore.displayOrder}
                            className="bg-slate-50/30"
                        />

                        <Observer>
                            {() => (
                                <Field>
                                    <FieldLabel>
                                        {t('master.table.status', { defaultValue: 'Status' })}
                                        <FieldReqMark />
                                    </FieldLabel>
                                    <RadioGroup
                                        className="flex flex-row gap-6 py-2"
                                        value={upsertStore.active.value ? "active" : "inactive"}
                                        onValueChange={(val) => upsertStore.active.set(val === "active")}
                                    >
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="active" id="status-active" />
                                            <Label htmlFor="status-active" className="font-normal cursor-pointer">
                                                {t('master.filters.active', { defaultValue: 'Active' })}
                                            </Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="inactive" id="status-inactive" />
                                            <Label htmlFor="status-inactive" className="font-normal cursor-pointer">
                                                {t('master.filters.inactive', { defaultValue: 'Inactive' })}
                                            </Label>
                                        </div>
                                    </RadioGroup>
                                </Field>
                            )}
                        </Observer>
                    </div>

                </div>
            </div>

            <div className="p-6 bg-white border-t border-slate-200 flex justify-end gap-3 ">
                <Button variant="outline" onClick={() => mainStore.closeUpsertDrawer()} >
                    <X className="w-4 h-4 mr-2" />
                    {t('actions.cancel', { defaultValue: 'Cancel' })}
                </Button>
                <Button
                    variant="default"
                    onClick={handleSave}
                    disabled={upsertStore.isSaving}

                >
                    <Save className="w-4 h-4 mr-2" />
                    {upsertStore.isSaving ? t('actions.saving', { defaultValue: 'Saving...' }) : (mainStore.upsertItemId ? t('actions.update', { defaultValue: 'Update Item' }) : t('actions.save', { defaultValue: 'Save' }))}
                </Button>
            </div>
        </div>
    );
});
