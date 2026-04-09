
import { PageError } from "@/features/common/shared/components/page-error";
import { UnsavedChangesGuard } from "@/features/shared/components/unsaved";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Button } from "@/ui/components/button";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { ActionDialog, ActionDialogBody, ActionDialogCloseButton, ActionDialogContent, ActionDialogFooter, ActionDialogHeader, ActionDialogTitle } from "@/ui/components/dialog/action-dialog";

import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { useSessionStore } from "@/features/session/context";

import { ROLE_DESCRIPTION_MAX_LENGTH, ROLE_NAME_MAX_LENGTH } from "@/domain/common/const/role-const";
import { baseNamespace, roleMgmtNamespace } from "@/i18n/namespaces";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { PermissionsContainer } from "./permissions-view";
import { RoleUpsertContext, RoleUpsertMode, RoleUpsertStore, useRoleUpsertStore } from "./store";

export type RoleUpsertViewProps = {
    roleId: string | null;
    mode: RoleUpsertMode;
    onClose: () => void;
    onSave: (id: string) => void;
}

export function RoleUpsertView(props: RoleUpsertViewProps) {
    const { t } = useTranslation([roleMgmtNamespace, baseNamespace]);
    const sessionStore = useSessionStore();
    const storeRef = useRef<RoleUpsertStore | null>(null);
    const [showDiscardDialog, setShowDiscardDialog] = useState(false);

    if (!storeRef.current) {
        storeRef.current = new RoleUpsertStore({
            roleId: props.roleId,
            onClose: props.onClose,
            onSave: props.onSave,
            mode: props.mode,
            t,
            sessionStore,
        });
    }
    const store = storeRef.current;

    const handleClose = () => {
        if (store.hasUnsavedChanges) {
            setShowDiscardDialog(true);
        } else {
            store.onClose();
        }
    };

    useEffect(() => {
        if (store.initLoadState.isInit) {
            store.loadInitData();
        }
    }, []);

    return (
        <RoleUpsertContext.Provider value={store}>
            <ActionDialog open={true} onOpenChange={handleClose}>
                <ActionDialogContent className="max-w-2xl min-h-60 h-full max-h-[700px]">
                    <Observer>
                        {() => {
                            if (store.initLoadState.isLoaded) {
                                return <ModalInner onRequestClose={handleClose} />;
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
                                        <PageError
                                            error={store.initLoadState.error}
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
            <ConfirmationDialog
                open={showDiscardDialog}
                onOpenChange={setShowDiscardDialog}
                title="Discard Changes?"
                description="Unsaved changes will be lost. Do you want to continue?"
                confirmLabel="Discard Changes"
                cancelLabel="Cancel"
                onConfirm={() => store.onClose()}
                variant="destructive"
            />
        </RoleUpsertContext.Provider>
    );
}


function ModalInner({ onRequestClose }: { onRequestClose: () => void }) {
    const { t } = useTranslation([roleMgmtNamespace, baseNamespace]);
    const store = useRoleUpsertStore();
    const dialogTitle = store.isCreateMode ? t("upsert.createTitle", { ns: roleMgmtNamespace }) :
                        store.isReadonly ? t("upsert.viewTitle", { ns: roleMgmtNamespace }) :
                        t("upsert.editTitle", { ns: roleMgmtNamespace });

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        store.saveRoleDetails();
    };

    return (
        <>
            {/* Header */}
            <ActionDialogHeader>
                <ActionDialogTitle>{dialogTitle}</ActionDialogTitle>
                <ActionDialogCloseButton onClose={onRequestClose} />
            </ActionDialogHeader>

            {/* Readonly Mode Banner */}
            <Observer>
                {() => {
                    const disabled = store.isReadonly || !store.canEdit;
                    if (disabled) {
                        return (
                            <div className="bg-[var(--color-warning-100)] dark:bg-[var(--color-warning-900)/20] border-l-4 border-[var(--color-warning)] text-[var(--color-warning-900)] dark:text-[var(--color-warning-100)] px-4 py-3">
                                <p className="text-sm">
                                    {t("upsert.readonlyModeMessage", { ns: roleMgmtNamespace })}
                                </p>
                            </div>
                        );
                    }
                    return null;
                }}
            </Observer>

            {/* Body */}
            <ActionDialogBody className="p-6">
                <Observer>
                    {() => {
                        const disabled = store.isReadonly || !store.canEdit;
                        return (
                            <form className="flex flex-col gap-6 flex-1" onSubmit={onSubmit} autoComplete="off">

                                {/* Role Name */}
                                <TextFormField
                                    id="input-role-name"
                                    label={t("fields.name.label", { ns: roleMgmtNamespace })}
                                    placeholder={t("fields.name.placeholder", { ns: roleMgmtNamespace })}
                                    field={store.formStore.name}
                                    required
                                    disabled={disabled}
                                    maxLength={ROLE_NAME_MAX_LENGTH}
                                />

                                {/* Role Description */}
                                <TextareaFormField
                                    rows={1}
                                    id="input-role-description"
                                    label={t("fields.description.label", { ns: roleMgmtNamespace })}
                                    placeholder={t("fields.description.placeholder", { ns: roleMgmtNamespace })}
                                    field={store.formStore.description}
                                    disabled={disabled}
                                    maxLength={ROLE_DESCRIPTION_MAX_LENGTH}
                                    showCharacterCount={true}
                                />

                                {/* Role Type */}
                                <SelectFormField
                                    id="input-role-type"
                                    label={t("fields.type.label", { ns: roleMgmtNamespace })}
                                    placeholder={t("fields.type.placeholder", { ns: roleMgmtNamespace })}
                                    field={store.formStore.type}
                                    required
                                    clearable
                                    options={store.allowedRoleTypes}
                                    optionLabel={(option) => option.label}
                                    optionValue={(option) => option.value}
                                    disabled={disabled}
                                />

                                {/* Permissions Group */}
                                <PermissionsContainer />
                            </form>
                        );
                    }}
                </Observer>
            </ActionDialogBody>


            {/* Footer */}
            <ActionDialogFooter>
                <Observer>
                    {() => {
                        const disabled = store.isReadonly || !store.canEdit;
                        return (
                            <>
                                {/* Cancel/Close Button */}
                                <Button variant="outline" onClick={onRequestClose}>
                                    {t("actions.cancel", { ns: baseNamespace })}
                                </Button>

                                {/* Save Button - Only show when not readonly and has edit permission */}
                                {!disabled && (
                                    <Button
                                        loading={store.saveState.isLoading}
                                        onClick={() => store.saveRoleDetails()}
                                    >
                                        {store.isCreateMode ? t("upsert.actionCreate", { ns: roleMgmtNamespace }) : t("actions.save", { ns: baseNamespace })}
                                    </Button>
                                )}
                            </>
                        );
                    }}
                </Observer>
            </ActionDialogFooter>
        </>
    );
}

