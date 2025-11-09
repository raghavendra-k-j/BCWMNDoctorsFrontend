import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { commonNamespace, roleMgmtNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { ActionDialog, ActionDialogBody, ActionDialogCloseButton, ActionDialogContent, ActionDialogFooter, ActionDialogHeader, ActionDialogTitle } from "@/ui/components/dialog/action-dialog";
import { Field, FieldLabel, FieldReqMark } from "@/ui/components/field";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { RoleUpsertContext, useRoleUpsertStore } from "./role-upsert-context";
import { RoleUpsertMode, RoleUpsertStore } from "./role-upsert-store";
import { TextField } from "@/ui/components/text-field";
import { TextAreaField } from "@/ui/components/textarea-field";
import { SelectField } from "@/ui/components/select-field";
import { StaffRoleType } from "@/domain/common/models/staff-role-type";
import type { Permission, PermissionGroup } from "@/domain/common/models/permission";
import { PermissionCheckbox } from "./permission-checkbox";
import { PermissionDependencyDialog } from "./permission-dependency-dialog";

export type RoleUpsertViewProps = {
    roleId: number | null;
    mode: RoleUpsertMode;
    onClose: () => void;
    onSave: (id: number) => void;
}

export function RoleUpsertView(props: RoleUpsertViewProps) {
    const { t } = useTranslation([roleMgmtNamespace, commonNamespace]);
    const storeRef = useRef<RoleUpsertStore | null>(null);
    
    if (!storeRef.current) {
        storeRef.current = new RoleUpsertStore({
            roleId: props.roleId,
            onClose: props.onClose,
            onSave: props.onSave,
            mode: props.mode,
            t
        });
    }
    const store = storeRef.current;

    useEffect(() => {
        if (store.initLoadState.isInit) {
            store.loadInitData();
        }
    }, [store]);

    return (
        <RoleUpsertContext.Provider value={store}>
            <ActionDialog open={true} onOpenChange={() => store.onClose()}>
                <ActionDialogContent className="max-w-2xl min-h-60 max-h-full">
                    <Observer>
                        {() => {
                            if (store.initLoadState.isLoaded) {
                                return <ModalInner />;
                            }
                            if (store.initLoadState.isLoading) {
                                return <AdminPageLoader />;
                            }
                            if (store.initLoadState.isError) {
                                return (
                                    <AdminPageError
                                        appError={store.initLoadState.error}
                                        onRetry={() => store.loadInitData()}
                                    />
                                );
                            }
                            return null;
                        }}
                    </Observer>
                </ActionDialogContent>
            </ActionDialog>
        </RoleUpsertContext.Provider>
    );
}


function ModalInner() {
    const store = useRoleUpsertStore();
    return (
        <>
            <Header />
            <Main />
            <UpsertModeFooter />
            <DependencyDialogObserver />
        </>
    );
}


function Main() {
    const store = useRoleUpsertStore();
    return (
        <ActionDialogBody>
            <UpsertMode />
        </ActionDialogBody>
    );
}



function Header() {
    const store = useRoleUpsertStore();
    const { t } = useTranslation([roleMgmtNamespace]);
    
    const titleKey = store.isCreateMode ? 'roles_modal_title_create' : 'roles_modal_title_edit';
    
    return (
        <ActionDialogHeader className="border-b border-default">
            <ActionDialogTitle className="font-bold text-base">
                {t(titleKey, { ns: roleMgmtNamespace })}
            </ActionDialogTitle>
            <ActionDialogCloseButton onClose={() => store.onClose()} />
        </ActionDialogHeader>
    );
}


function UpsertModeFooter() {
    const store = useRoleUpsertStore();
    const { t } = useTranslation([commonNamespace]);
    
    return (
        <ActionDialogFooter>
            <Button variant="outline" onClick={() => store.onClose()}>
                {t('action_cancel', { ns: commonNamespace })}
            </Button>
            <Observer>
                {() => (
                    <Button
                        loading={store.submitState.isLoading}
                        onClick={() => store.saveRoleDetails()}
                    >
                        {store.isCreateMode 
                            ? t('action_save', { ns: commonNamespace }) 
                            : t('action_save_changes', { ns: commonNamespace })}
                    </Button>
                )}
            </Observer>
        </ActionDialogFooter>
    );
}


function UpsertMode() {
    const store = useRoleUpsertStore();
    const { t } = useTranslation([roleMgmtNamespace]);

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        store.saveRoleDetails();
    };

    return (
        <form className="flex flex-col gap-6 p-6" onSubmit={onSubmit} autoComplete="off">
            <SelectField
                label={t('roles_form_label_type')}
                required
                field={store.formState.type}
                options={store.allowedRoleTypes}
                optionValueGetter={(role) => role.value}
                optionLabelGetter={(role) => role.label}
                valueGetter={(role) => role.value}
                valueSetter={(value) => StaffRoleType.fromValue(value)}
                placeholder={t('roles_form_placeholder_type')}
                disabled={!store.isCreateMode}
            />

            <TextField
                id="input-role-name"
                label={t('roles_form_label_name')}
                required
                field={store.formState.name}
                placeholder={t('roles_form_placeholder_name')}
            />

            <TextAreaField
                rows={2}
                id="input-role-description"
                label={t('roles_form_label_description')}
                field={store.formState.description}
                placeholder={t('roles_form_placeholder_description')}
            />

            <PermissionsList />
        </form>
    );
}


function PermissionsList() {
    const store = useRoleUpsertStore();
    const { t } = useTranslation([roleMgmtNamespace]);

    return (
        <Observer>
            {() => {
                const permissionGroups = store.permissionGroups;
                const isReloading = store.permissionsLoadState.isLoading;

                return (
                    <Field>
                        <FieldLabel>
                            {t('roles_form_label_permissions')}
                            <FieldReqMark />
                        </FieldLabel>
                        <div className="border border-default rounded divide-y divide-default">
                            <div className="p-4 bg-surface-secondary">
                                <Observer>
                                    {() => (
                                        <PermissionCheckbox
                                            onChange={() => store.formState.toggleAllPermissions()}
                                            checked={
                                                store.formState.areSomePermissionsSelected
                                                    ? "indeterminate"
                                                    : store.formState.areAllPermissionsSelected
                                            }
                                            id="checkbox-permission-select-all"
                                            label={t('roles_btn_select_all')}
                                            className="font-semibold"
                                            disabled={isReloading}
                                        />
                                    )}
                                </Observer>
                            </div>

                            {isReloading ? (
                                <div className="p-8 text-center text-secondary">
                                    Loading permissions...
                                </div>
                            ) : (
                                permissionGroups.map((group) => (
                                    <PermissionGroupItem
                                        key={group.id}
                                        item={group}
                                    />
                                ))
                            )}
                        </div>
                    </Field>
                );
            }}
        </Observer>
    );
}

function PermissionGroupItem({ item }: { item: PermissionGroup }) {
    const store = useRoleUpsertStore();
    const permissions = item.permissions;
    const isReloading = store.permissionsLoadState.isLoading;

    return (
        <div className="space-y-3 p-4">
            {/* Group Header with Select All */}
            <Observer>
                {() => (
                    <PermissionCheckbox
                        onChange={() => store.formState.toggleGroupPermissions(item.id)}
                        checked={
                            store.formState.isGroupPartiallySelected(item.id)
                                ? "indeterminate"
                                : store.formState.isGroupFullySelected(item.id)
                        }
                        id={`checkbox-group-${item.id}`}
                        label={item.name}
                        className="font-semibold text-sm"
                        disabled={isReloading}
                    />
                )}
            </Observer>

            {/* Individual Permissions - Responsive Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-6">
                {permissions.map((permission) => (
                    <PermissionItem
                        key={permission.id}
                        item={permission}
                        disabled={isReloading}
                    />
                ))}
            </div>
        </div>
    );
}


function PermissionItem({ item, disabled = false }: { item: Permission; disabled?: boolean }) {
    const store = useRoleUpsertStore();
    return (
        <Observer>
            {() => {
                const isImplicit = store.formState.isPermissionImplicit(item.id);
                return (
                    <PermissionCheckbox
                        onChange={() => store.formState.togglePermission(item.id)}
                        checked={store.formState.isPermissionSelected(item.id)}
                        id={`checkbox-permission-${item.id}`}
                        label={item.name}
                        disabled={disabled}
                        isImplicit={isImplicit}
                        implicitInfo={isImplicit ? "This permission is automatically selected as a dependency" : undefined}
                    />
                );
            }}
        </Observer>
    );
}

function DependencyDialogObserver() {
    const store = useRoleUpsertStore();
    
    return (
        <Observer>
            {() => {
                const pendingPermission = store.formState.pendingPermissionId 
                    ? store.formState.permissionById.get(store.formState.pendingPermissionId)
                    : null;

                return (
                    <PermissionDependencyDialog
                        open={store.formState.dependencyDialogOpen}
                        onOpenChange={(open) => {
                            if (!open) {
                                store.formState.cancelUncheckPermission();
                            }
                        }}
                        permissionName={pendingPermission?.name ?? ""}
                        affectedPermissions={store.formState.affectedPermissions}
                        onConfirm={() => store.formState.confirmUncheckPermission()}
                        onCancel={() => store.formState.cancelUncheckPermission()}
                    />
                );
            }}
        </Observer>
    );
}
