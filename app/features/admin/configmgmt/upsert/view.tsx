import type { ConfigItem } from "@/domain/configmgmt/models/config-mgmt-models";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { baseNamespace, configMgmtNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { CheckboxItem } from "@/ui/components/checkbox/checkbox";
import {
    ActionDialog,
    ActionDialogBody,
    ActionDialogCloseButton,
    ActionDialogContent,
    ActionDialogFooter,
    ActionDialogHeader,
    ActionDialogTitle
} from "@/ui/components/dialog/action-dialog";
import { Field, FieldDescription, FieldLabel } from "@/ui/components/field/field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ConfigUpsertMode } from "../list/store";
import { ConfigUpsertContext, ConfigUpsertStore, useConfigUpsertStore } from "./store";

export type ConfigUpsertViewProps = {
    config: ConfigItem | null;
    mode: ConfigUpsertMode;
    onClose: () => void;
    onSave: () => void;
}

export function ConfigUpsertView(props: ConfigUpsertViewProps) {
    const storeRef = useRef<ConfigUpsertStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new ConfigUpsertStore({
            config: props.config,
            onClose: props.onClose,
            onSave: props.onSave,
            mode: props.mode,
        });
    }
    const store = storeRef.current;

    useEffect(() => {
        if (store.initLoadState.isInit) {
            store.loadInitData();
        }
    }, []);

    return (
        <ConfigUpsertContext.Provider value={store}>
            <ActionDialog open={true} onOpenChange={() => store.onClose()}>
                <ActionDialogContent className="max-w-xl min-h-60 max-h-[90vh] flex flex-col">
                    <Observer>
                        {() => {
                            if (store.initLoadState.isLoaded) {
                                return <ModalInner />;
                            }
                            if (store.initLoadState.isLoading) {
                                return (
                                    <ActionDialogBody>
                                        <AdminPageLoader />
                                    </ActionDialogBody>
                                );
                            }
                            if (store.initLoadState.isError) {
                                return (
                                    <ActionDialogBody>
                                        <AdminPageError
                                            appError={store.initLoadState.error}
                                            onRetry={() => store.loadInitData()}
                                        />
                                    </ActionDialogBody>
                                );
                            }
                            return null;
                        }}
                    </Observer>
                </ActionDialogContent>
            </ActionDialog>
        </ConfigUpsertContext.Provider>
    );
}


function ModalInner() {
    const store = useConfigUpsertStore();
    const { t } = useTranslation([configMgmtNamespace, baseNamespace]);
    const dialogTitle = store.isCreateMode 
        ? t('modal.title.create', { ns: configMgmtNamespace }) 
        : t('modal.title.edit', { ns: configMgmtNamespace });

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        store.saveConfigDetails();
    };

    return (
        <>
            {/* Header */}
            <ActionDialogHeader>
                <ActionDialogTitle>{dialogTitle}</ActionDialogTitle>
                <ActionDialogCloseButton onClose={() => store.onClose()} />
            </ActionDialogHeader>

            {/* Body */}
            <ActionDialogBody className="p-6 overflow-y-auto flex-1">
                <form className="flex flex-col gap-6 flex-1" onSubmit={onSubmit} autoComplete="off">

                    {/* Config Key */}
                    <TextFormField
                        id="input-config-key"
                        label={t('form.fields.key', { ns: configMgmtNamespace })}
                        placeholder={t('form.placeholders.key', { ns: configMgmtNamespace })}
                        field={store.formStore.configKey}
                        required
                        disabled={store.isUpdateMode}
                        description={t('form.descriptions.key', { ns: configMgmtNamespace })}
                    />

                    {/* Data Type - disabled in edit mode */}
                    <SelectFormField
                        id="input-data-type"
                        label={t('form.fields.datatype', { ns: configMgmtNamespace })}
                        placeholder={t('form.placeholders.datatype', { ns: configMgmtNamespace })}
                        field={store.formStore.dataType}
                        required
                        disabled={store.isUpdateMode}
                        options={store.formStore.dataTypeOptions}
                        optionLabel={(option) => option.label}
                        optionValue={(option) => option.value}
                    />

                    {/* Value field - changes based on data type */}
                    <Observer>
                        {() => {
                            const dataType = store.formStore.selectedDataType;
                            return <ValueField key={dataType} />;
                        }}
                    </Observer>

                    {/* Config Group */}
                    <TextFormField
                        id="input-config-group"
                        label={t('form.fields.group', { ns: configMgmtNamespace })}
                        placeholder={t('form.placeholders.group', { ns: configMgmtNamespace })}
                        field={store.formStore.configGroup}
                        description={t('form.descriptions.group', { ns: configMgmtNamespace })}
                    />
                </form>
            </ActionDialogBody>


            {/* Footer */}
            <ActionDialogFooter>

                {/* Cancel Button */}
                <Button variant="outline" onClick={() => store.onClose()}>
                    {t('actions.cancel', { ns: baseNamespace })}
                </Button>

                {/* Save Button */}
                <Observer>
                    {() => (
                        <Button
                            loading={store.saveState.isLoading}
                            onClick={() => store.saveConfigDetails()}
                        >
                            {store.isCreateMode 
                                ? t('actions.create', { ns: configMgmtNamespace }) 
                                : t('actions.save', { ns: baseNamespace })}
                        </Button>
                    )}
                </Observer>

            </ActionDialogFooter>
        </>
    );
}


/**
 * Renders the appropriate value field based on the selected data type
 */
function ValueField() {
    const store = useConfigUpsertStore();
    const { t } = useTranslation([configMgmtNamespace, baseNamespace]);
    const dataType = store.formStore.selectedDataType;

    switch (dataType) {
        case 'STRING':
            return (
                <TextFormField
                    id="input-config-value-string"
                    label={t('form.fields.value', { ns: configMgmtNamespace })}
                    placeholder={t('form.placeholders.value.string', { ns: configMgmtNamespace })}
                    field={store.formStore.stringValue}
                    required
                    description={t('form.descriptions.value.string', { ns: configMgmtNamespace })}
                />
            );

        case 'NUMBER':
            return (
                <TextFormField
                    id="input-config-value-number"
                    label={t('form.fields.value', { ns: configMgmtNamespace })}
                    placeholder={t('form.placeholders.value.number', { ns: configMgmtNamespace })}
                    field={store.formStore.numberValue}
                    required
                    type="number"
                    description={t('form.descriptions.value.number', { ns: configMgmtNamespace })}
                />
            );

        case 'BOOLEAN':
            return (
                <Field className="gap-2">
                    <FieldLabel>{t('form.fields.value', { ns: configMgmtNamespace })}</FieldLabel>
                    <Observer>
                        {() => (
                            <CheckboxItem
                                id="input-config-value-boolean"
                                label={store.formStore.booleanValue.value 
                                    ? t('form.labels.boolean.true', { ns: configMgmtNamespace })
                                    : t('form.labels.boolean.false', { ns: configMgmtNamespace })}
                                checked={store.formStore.booleanValue.value}
                                onCheckedChange={(checked) => {
                                    store.formStore.booleanValue.set(checked === true);
                                }}
                            />
                        )}
                    </Observer>
                    <FieldDescription>
                        {t('form.descriptions.value.boolean', { ns: configMgmtNamespace })}
                    </FieldDescription>
                </Field>
            );

        case 'JSON':
            return (
                <TextareaFormField
                    id="input-config-value-json"
                    label={t('form.fields.value.json', { ns: configMgmtNamespace })}
                    placeholder={t('form.placeholders.value.json', { ns: configMgmtNamespace })}
                    field={store.formStore.jsonValue}
                    required
                    rows={8}
                    description={t('form.descriptions.value.json', { ns: configMgmtNamespace })}
                />
            );

        case 'LIST':
            return (
                <TextareaFormField
                    id="input-config-value-list"
                    label={t('form.fields.value.list', { ns: configMgmtNamespace })}
                    placeholder={t('form.placeholders.value.list', { ns: configMgmtNamespace })}
                    field={store.formStore.jsonValue}
                    required
                    rows={6}
                    description={t('form.descriptions.value.list', { ns: configMgmtNamespace })}
                />
            );

        default:
            return null;
    }
}
