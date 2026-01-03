import { useState } from 'react';
import { observer } from 'mobx-react-lite';
import { MedicalHistoryCategory, MedicalHistoryInputType } from '@/domain/admin/medical-history-master/models';
import { Button } from '@/ui/components/button';
import { SaveButton } from '@/features/shared/components/button/save-button';
import { useMedicalHistoryStore } from '../context';
import { useTranslation } from 'react-i18next';
import { medicalHistoryNamespace, commonNamespace } from '@/i18n/namespaces';
import { cn } from '@/ui/utils/cn';
import { RadioGroup, RadioGroupItem } from '@/ui/components/radio/radio-group';
import { Label } from '@/ui/components/label/label';
import { Field, FieldLabel, FieldDescription, FieldReqMark } from '@/ui/components/field/field';
import { Observer } from 'mobx-react-lite';
import { X } from 'lucide-react';
import { Badge } from '@/ui/components/badge';
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { MedicalHistoryUpsertStore } from '../modal-store';
import { Input } from '@/ui/components/input/input';
import { CreateButton } from '@/features/shared/components/button/create-button';
import { alphanumericFormatter, digitsOnlyFormatter } from '@/ui/input-formatters';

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
        return <div className="p-12 flex justify-center items-center text-slate-500 font-medium">
            <div className="animate-pulse">{t('status.loading')}</div>
        </div>;
    }

    return (
        <div className="flex flex-col h-full bg-white">
            <div className="flex-1 p-8 space-y-8 overflow-y-auto">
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

                {(upsertStore.inputType.value === MedicalHistoryInputType.SINGLE_SELECT ||
                    upsertStore.inputType.value === MedicalHistoryInputType.MULTI_SELECT) && (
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
                                            inputFormatters={[alphanumericFormatter()]}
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

                            <Observer>
                                {() => (
                                    <div className="flex flex-wrap gap-2 min-h-[40px] p-3 rounded-lg bg-slate-50 border border-slate-100">
                                        {upsertStore.optionsList.length === 0 ? (
                                            <span className="text-xs text-slate-400 italic">No options added yet</span>
                                        ) : (
                                            upsertStore.optionsList.map((opt, idx) => (
                                                <Badge
                                                    key={idx}
                                                    variant="secondary"
                                                    className="pl-2.5 pr-1.5 py-1 gap-1.5 hover:bg-neutral-200 transition-colors border-neutral-200"
                                                >
                                                    {opt}
                                                    <button
                                                        type="button"
                                                        onClick={() => upsertStore.removeOption(idx)}
                                                        className="h-4 w-4 rounded-full flex items-center justify-center hover:bg-black/10 text-neutral-500 hover:text-red-600 transition-all pointer-events-auto"
                                                    >
                                                        <X className="h-2.5 w-2.5" />
                                                    </button>
                                                </Badge>
                                            ))
                                        )}
                                    </div>
                                )}
                            </Observer>

                        </div>
                    )}

                <div className="space-y-8">
                    <Observer>
                        {() => (
                            <Field>
                                <FieldLabel>
                                    {t('master.table.default')}
                                    <FieldReqMark />
                                </FieldLabel>
                                <RadioGroup
                                    className="flex flex-row gap-6 py-1"
                                    value={upsertStore.displayDefault.value ? "yes" : "no"}
                                    onValueChange={(val) => upsertStore.displayDefault.set(val === "yes")}
                                >
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="yes" id="default-yes" />
                                        <Label htmlFor="default-yes" className="font-normal cursor-pointer ">
                                            {t('master.upsert.default_yes')}
                                        </Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="no" id="default-no" />
                                        <Label htmlFor="default-no" className="font-normal cursor-pointer ">
                                            {t('master.upsert.default_no')}
                                        </Label>
                                    </div>
                                </RadioGroup>
                                <FieldDescription className="text-slate-400 text-xs text-info">
                                    {upsertStore.displayDefault.value
                                        ? t('master.upsert.default_yes_desc')
                                        : t('master.upsert.default_no_desc')}
                                </FieldDescription>
                            </Field>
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
                                <Field>
                                    <FieldLabel>
                                        {t('master.table.status')}
                                        <FieldReqMark />
                                    </FieldLabel>
                                    <RadioGroup
                                        className="flex flex-row gap-6 py-1"
                                        value={upsertStore.active.value ? "active" : "inactive"}
                                        onValueChange={(val) => upsertStore.active.set(val === "active")}
                                    >
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="active" id="status-active" />
                                            <Label htmlFor="status-active" className="font-normal cursor-pointer ">
                                                {t('master.filters.active')}
                                            </Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="inactive" id="status-inactive" />
                                            <Label htmlFor="status-inactive" className="font-normal cursor-pointer ">
                                                {t('master.filters.inactive')}
                                            </Label>
                                        </div>
                                    </RadioGroup>
                                </Field>
                            )}
                        </Observer>
                    )}
                </div>
            </div>

            <div className="p-4 border-t flex justify-end gap-3">
                <Button
                    variant="outline"
                    onClick={() => mainStore.closeUpsertDrawer()}
                    className="h-9 px-4 rounded-md text-sm font-medium"
                >
                    {t('actions.cancel')}
                </Button>
                <SaveButton
                    variant="default"
                    onClick={handleSave}
                    disabled={upsertStore.isSaving || upsertStore.isDuplicate}
                    className="h-9 px-6 rounded-md text-sm font-medium border-none"
                    text={upsertStore.isSaving ? t('actions.saving') : (mainStore.upsertItemId ? t('actions.update') : t('actions.save'))}
                />
            </div>
        </div>
    );
});
