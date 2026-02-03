import { MedicalHistoryCategory, MedicalHistoryInputType } from '@/domain/admin/medical-history-master/models';
import { QuickDrawerBody, QuickDrawerFooter, QuickDrawerHeader } from '@/features/shared/components/admin-containers/quick-drawer';
import { CreateButton } from '@/features/shared/components/button/create-button';
import { SaveButton } from '@/features/shared/components/button/save-button';
import { AdminPageLoader } from '@/features/shared/components/states/admin-page-loader';
import { commonNamespace, medicalHistoryNamespace } from '@/i18n/namespaces';
import { Badge } from '@/ui/components/badge';
import { Button } from '@/ui/components/button';
import { CheckField } from "@/ui/components/check-field/check-field";
import { FieldDescription, FieldLabel } from '@/ui/components/field/field';
import { Input } from '@/ui/components/input/input';
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { digitsOnlyFormatter } from '@/ui/input-formatters';
import { sentenceTextFormatter } from '@/ui/input-formatters/base-formatters';
import { cn } from '@/ui/utils/cn';
import { X } from 'lucide-react';
import { observer, Observer } from 'mobx-react-lite';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMedicalHistoryStore } from '../context';
import { MedicalHistoryUpsertStore } from '../modal-store';
import { AuditHistoryCard } from './audit-history-card';

export const MedicalHistoryUpsertView = observer(() => {
    const mainStore = useMedicalHistoryStore();
    const { t } = useTranslation([medicalHistoryNamespace, commonNamespace]);
    const [upsertStore] = useState(() => new MedicalHistoryUpsertStore(mainStore.upsertItemId));
    const [currentOption, setCurrentOption] = useState("");

    const handleSave = async () => {
        const success = await upsertStore.save();
        if (success) {
            mainStore.closeUpsertDrawer();
            mainStore.loadList();
        }
    };

    const handleAddOption = () => {
        if (currentOption.trim()) {
            upsertStore.addOption(currentOption);
            setCurrentOption("");
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddOption();
        }
    };

    if (upsertStore.isLoading) {
        return <AdminPageLoader />;
    }

    return (
        <>
            <QuickDrawerHeader
                title={upsertStore.id ? t('master.actions.edit') : t('master.actions.add')}
                description={t('master.upsert_description')}
            />

            <QuickDrawerBody className="space-y-6">
                <SelectFormField
                    id="input-category"
                    label={t('master.table.category')}
                    required
                    field={upsertStore.category}
                    options={Object.values(MedicalHistoryCategory)}
                    optionLabel={(v) => v}
                    optionValue={(v) => v}
                    placeholder="Select category..."
                />

                <div className="space-y-1">
                    <TextFormField
                        id="input-display-name"
                        label={t('master.table.display_name')}
                        placeholder="e.g. Diabetes"
                        required
                        field={upsertStore.displayName}
                        className={cn(upsertStore.isDuplicate && "border-red-500")}
                    />
                    {upsertStore.isDuplicate && (
                        <p className="text-[11px] text-red-500 font-medium pl-1">
                            {t('master.errors.duplicate_name')}
                        </p>
                    )}
                </div>

                <SelectFormField
                    id="input-input-type"
                    label={t('master.table.input_type')}
                    required
                    field={upsertStore.inputType}
                    options={Object.values(MedicalHistoryInputType)}
                    optionLabel={(v) => v}
                    optionValue={(v) => v}
                    placeholder="Select input type..."
                />

                <Observer>
                    {() => (
                        (upsertStore.inputType.value === MedicalHistoryInputType.SINGLE_SELECT ||
                            upsertStore.inputType.value === MedicalHistoryInputType.MULTI_SELECT) ? (
                            <div className="space-y-3">
                                <div className="flex items-end gap-2">
                                    <div className="flex-1">
                                        <FieldLabel>{t('master.table.options')}</FieldLabel>
                                        <div className="flex gap-2">
                                            <Input
                                                value={currentOption}
                                                onChange={(e) => setCurrentOption(e.target.value)}
                                                onKeyDown={handleKeyPress}
                                                placeholder={t('master.upsert.option_placeholder')}
                                                inputFormatters={[sentenceTextFormatter()]}
                                            />
                                            <CreateButton
                                                type="button"
                                                variant="outline"
                                                onClick={handleAddOption}
                                                text={t('common.add')}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-2 min-h-[40px] p-3 rounded-lg bg-slate-50 border border-slate-100">
                                    {upsertStore.optionsList.length === 0 ? (
                                        <div className="text-xs text-slate-400 italic">No options added yet</div>
                                    ) : (
                                        upsertStore.optionsList.map((opt, idx) => (
                                            <Badge
                                                key={idx}
                                                variant="secondary"
                                                className="pl-2.5 pr-1.5 py-1 gap-1.5 hover:bg-neutral-200 transition-colors border-neutral"
                                            >
                                                {opt}
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    onClick={() => upsertStore.removeOption(idx)}
                                                    className="h-4 w-4 p-0 rounded-full hover:text-destructive transition-colors"
                                                >
                                                    <X className="h-2.5 w-2.5" />
                                                </Button>
                                            </Badge>
                                        ))
                                    )}
                                </div>
                                {upsertStore.optionsList.length === 0 && (
                                    <p className="text-[11px] text-red-500 font-medium pl-1 mt-1">
                                        Options are required
                                    </p>
                                )}
                            </div>
                        ) : null
                    )}
                </Observer>

                <div className="space-y-6">
                    <Observer>
                        {() => (
                            <div className="flex flex-col gap-1">
                                <CheckField
                                    id="input-display-default"
                                    label={t('master.table.default')}
                                    value={upsertStore.displayDefault.value}
                                    onChange={(val) => upsertStore.displayDefault.set(val)}
                                />
                                <FieldDescription>
                                    {upsertStore.displayDefault.value
                                        ? t('master.upsert.default_yes_desc')
                                        : t('master.upsert.default_no_desc')}
                                </FieldDescription>
                            </div>
                        )}
                    </Observer>

                    <Observer>
                        {() => (
                            <TextFormField
                                id="input-display-order"
                                label={t('master.table.order')}
                                required
                                field={upsertStore.displayOrder}
                                inputFormatters={[digitsOnlyFormatter()]}
                                placeholder={!upsertStore.id ? `Suggested: ${upsertStore.nextAvailableOrder}` : undefined}
                            />
                        )}
                    </Observer>

                    {upsertStore.id && (
                        <Observer>
                            {() => (
                                <CheckField
                                    id="input-status-active"
                                    label={t('master.filters.active')}
                                    value={upsertStore.active.value}
                                    onChange={(val) => upsertStore.active.set(val)}
                                />
                            )}
                        </Observer>
                    )}
                </div>

                {upsertStore.id && (
                    <Observer>
                        {() => (
                            <div className="mt-8 pt-6 border-t border-slate-100">
                                <AuditHistoryCard
                                    createdAt={upsertStore.createdAt}
                                    createdBy={upsertStore.createdBy}
                                    updatedAt={upsertStore.updatedAt}
                                    updatedBy={upsertStore.updatedBy}
                                    inactivatedAt={upsertStore.inactivatedAt}
                                />
                            </div>
                        )}
                    </Observer>
                )}
            </QuickDrawerBody>

            <QuickDrawerFooter>
                <Button
                    variant="outline"
                    onClick={() => mainStore.closeUpsertDrawer()}
                >
                    {t('actions.cancel')}
                </Button>
                <SaveButton
                    variant="default"
                    onClick={handleSave}
                    disabled={upsertStore.isSaving || upsertStore.isDuplicate}
                    text={upsertStore.isSaving ? t('actions.saving') : (mainStore.upsertItemId ? t('actions.update') : t('actions.save'))}
                />
            </QuickDrawerFooter>
        </>
    );
});
