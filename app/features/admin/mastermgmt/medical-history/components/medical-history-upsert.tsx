import React, { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { MedicalHistoryUpsertStore } from '../upsert-store';
import { MedicalHistoryCategory, MedicalHistoryInputType } from '@/domain/admin/medical-history-master/models';
import { TextField } from '@/ui/components/text-field';
import { SelectField } from '@/ui/components/select-field';
import { CheckField } from '@/ui/components/check-field';
import { Button } from '@/ui/components/button';
import { useMedicalHistoryStore } from '../context';
import { useTranslation } from 'react-i18next';
import { medicalHistoryNamespace, commonNamespace } from '@/i18n/namespaces';
import { Save, X } from 'lucide-react';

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
                        options={Object.values(MedicalHistoryCategory).map(c => ({ label: c, value: c }))}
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
                        options={Object.values(MedicalHistoryInputType).map(t => ({ label: t, value: t }))}
                    />

                    <TextField
                        label={t('master.table.options', { defaultValue: 'Options' })}
                        placeholder="e.g. No, Yes, Sometimes"
                        field={upsertStore.options}
                        disabled={upsertStore.inputType.value === 'Free text'}
                        className="bg-slate-50/30"
                    />

                    <div className="grid grid-cols-2 gap-6 p-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                        <TextField
                            label={t('master.table.order', { defaultValue: 'Display Order' })}
                            type="number"
                            required
                            field={upsertStore.displayOrder}
                            className="bg-white"
                        />
                        <div className="flex items-end pb-3">
                            <CheckField
                                label={t('master.table.default', { defaultValue: 'Display Default' })}
                                field={upsertStore.displayDefault}
                            />
                        </div>
                    </div>

                    <div className="pt-2">
                        <CheckField
                            label={t('master.filters.active', { defaultValue: 'Active Status' })}
                            field={upsertStore.active}
                        />
                    </div>
                </div>
            </div>

            <div className="p-6 bg-white border-t border-slate-200 flex justify-end gap-3 shadow-[0_-4px_12px_rgba(0,0,0,0.03)]">
                <Button variant="outline" onClick={() => mainStore.closeUpsertDrawer()} className="h-11 px-6 text-slate-600 hover:bg-slate-50">
                    <X className="w-4 h-4 mr-2" />
                    {t('actions.cancel', { ns: commonNamespace })}
                </Button>
                <Button
                    variant="default"
                    onClick={handleSave}
                    disabled={upsertStore.isSaving}
                    className="h-11 px-8 bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-200/50"
                >
                    <Save className="w-4 h-4 mr-2" />
                    {upsertStore.isSaving ? t('actions.saving', { ns: commonNamespace }) : (mainStore.upsertItemId ? t('actions.update', { ns: commonNamespace, defaultValue: 'Update Item' }) : t('actions.save', { ns: commonNamespace }))}
                </Button>
            </div>
        </div>
    );
});
