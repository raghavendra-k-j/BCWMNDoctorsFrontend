import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { commonNamespace, roleMgmtNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { ActionDialog, ActionDialogBody, ActionDialogCloseButton, ActionDialogContent, ActionDialogFooter, ActionDialogHeader, ActionDialogTitle } from "@/ui/components/dialog/action-dialog";
import { Field, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field";
import { Input } from "@/ui/components/input";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { RoleUpsertContext, useRoleUpsertStore } from "./role-upsert-context";
import { RoleUpsertMode, RoleUpsertStore } from "./role-upsert-store";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select";
import { Textarea } from "@/ui/components/textarea";
import { useForm } from "react-hook-form";
import type { UpsertRoleFormData } from "./upsert-models";
import { TextField } from "@/ui/components/text-field";
import { TextAreaField } from "@/ui/components/textarea-field";
import { SelectField } from "@/ui/components/select-field";
import { StaffRoleType } from "@/domain/common/models/staff-role-type";
import type { Permission, PermissionGroup } from "@/domain/common/models/permission";
import { CheckField } from "@/ui/components/check-field";
import { Checkbox, CheckboxItem } from "@/ui/components/checkbox";

export type RoleUpsertViewProps = {
    roleId: number | null;
    mode: RoleUpsertMode;
    onClose: () => void;
    onSave: (id: number) => void;
}

export function RoleUpsertView(props: RoleUpsertViewProps) {
    const storeRef = useRef<RoleUpsertStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new RoleUpsertStore({
            roleId: props.roleId,
            onClose: props.onClose,
            onSave: props.onSave,
            mode: props.mode
        });
    }
    const store = storeRef.current;

    useEffect(() => {
        if (store.initLoadState.isInit) {
            store.loadInitData();
        }
    }, [store]);

    return (<RoleUpsertContext.Provider value={store}>
        <ActionDialog open={true} onOpenChange={() => store.onClose()}>
            <ActionDialogContent className="max-w-2xl min-h-60 max-h-full">
                <Observer>
                    {() => {
                        if (store.initLoadState.isLoaded) {
                            return (<ModalInner />);
                        }
                        else if (store.initLoadState.isLoading) {
                            return (<AdminPageLoader />);
                        }
                        else if (store.initLoadState.isError) {
                            const appError = store.initLoadState.error;
                            // TODO: Error Message is Not Scrollable
                            return (<AdminPageError
                                appError={appError}
                                onRetry={() => store.loadInitData()}
                            />);
                        }
                        return null;
                    }}
                </Observer>
            </ActionDialogContent>
        </ActionDialog>
    </RoleUpsertContext.Provider>);
}


function ModalInner() {
    const store = useRoleUpsertStore();
    return (
        <>
            <Header />
            <Main />
            <Observer>
                {() => {
                    if (store.isEditOrCreateMode) {
                        return <UpsertModeFooter />;
                    }
                    return null;
                }}
            </Observer>
        </>
    );
}


function Main() {
    const store = useRoleUpsertStore();
    return (<ActionDialogBody>
        <Observer>
            {() => {
                if (store.isViewMode) {
                    return <ViewModeMain />;
                }
                return <UpsertMode />;
            }}
        </Observer>
    </ActionDialogBody>);
}


function Header() {
    const store = useRoleUpsertStore();
    const { t } = useTranslation([roleMgmtNamespace]);
    let title: string = "";
    if (store.isCreateMode) {
        title = t('role_upsert_modal_create_title', { ns: roleMgmtNamespace });
    }
    else if (store.isEditMode) {
        title = t('role_upsert_modal_update_title', { ns: roleMgmtNamespace });
    }
    else {
        title = t('role_upsert_modal_view_title', { ns: roleMgmtNamespace });
    }
    return (<ActionDialogHeader className="border-b border-default">
        <ActionDialogTitle className="font-bold text-base">{title}</ActionDialogTitle>
        <ActionDialogCloseButton onClose={() => store.onClose()} />
    </ActionDialogHeader>);
}


function UpsertModeFooter() {
    const store = useRoleUpsertStore();
    const { t } = useTranslation([commonNamespace]);
    return (<ActionDialogFooter>
        <Button variant={"outline"} onClick={() => store.onClose()}>
            {t('action_cancel', { ns: commonNamespace })}
        </Button>
        <Observer>
            {() => {
                return (
                    <Button
                        loading={store.submitState.isLoading}
                        onClick={() => store.submitForm()}
                    >
                        {store.isCreateMode ? t('action_save', { ns: commonNamespace }) : t('action_save_changes', { ns: commonNamespace })}
                    </Button>
                );
            }}
        </Observer>
    </ActionDialogFooter>);
}


function ViewModeMain() {
    return (<div>View Mode</div>);
}



function UpsertMode() {
    const store = useRoleUpsertStore();
    const { t } = useTranslation([roleMgmtNamespace]);

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        store.submitForm();
    };

    return (<form className="flex flex-col gap-6 p-6" onSubmit={onSubmit} autoComplete="off">

        {/* Type Field */}
        <SelectField
            label={t('upsert_form_field_role_type_label')}
            required
            field={store.type}
            options={store.allowedRoleTypes}
            optionValueGetter={(role) => role.value}
            optionLabelGetter={(role) => role.label}
            valueGetter={(role) => role.value}
            valueSetter={(value) => StaffRoleType.fromValue(value)}
            placeholder={t('upsert_form_field_role_type_placeholder')}
        />

        {/* Name Field*/}
        <TextField
            id="input-role-name"
            label={t('upsert_form_field_role_name_label')}
            required
            field={store.name}
            placeholder={t('upsert_form_field_role_name_placeholder')}
        />

        {/* Description Field */}
        <TextAreaField
            rows={2}
            id="input-role-description"
            label={t('upsert_form_field_role_description_label')}
            field={store.description}
            placeholder={t('upsert_form_field_role_description_placeholder')}
        />

        {/* Permissions List */}
        <PermissionsList />

    </form>);
}




function PermissionsList() {
    const store = useRoleUpsertStore();
    const { t } = useTranslation([roleMgmtNamespace]);
    const permissionGroups = store.permissionGroups;

    return (
        <Field>
            <FieldLabel>
                {t('upsert_form_field_role_permissions_label')}
                <FieldReqMark />
            </FieldLabel>
            <div className="border border-default rounded divide-y divide-default">
                {/* Select All Header */}
                <div className="p-4 bg-surface-secondary">
                    <Observer>
                        {() => (
                            <CheckboxItem
                                onClick={() => store.toggleAllPermissions()}
                                checked={store.areAllPermissionsSelected}
                                indeterminate={store.areSomePermissionsSelected}
                                id="checkbox-permission-select-all"
                                label={t('upsert_form_field_role_permissions_select_all')}
                            />
                        )}
                    </Observer>
                </div>

                {permissionGroups.map((group) => (
                    <PermissionGroupItem
                        key={group.id}
                        item={group}
                        store={store}
                    />
                ))}
            </div>
        </Field>
    );
}

function PermissionGroupItem({ item, store }: { item: PermissionGroup, store: RoleUpsertStore }) {
    const permissions = item.permissions;

    return (
        <div className="space-y-3 p-4">
            {/* Group Header with Select All */}
            <Observer>
                {() => (
                    <CheckboxItem
                        onClick={() => store.toggleGroupPermissions(item.id)}
                        checked={store.isGroupFullySelected(item.id)}
                        indeterminate={store.isGroupPartiallySelected(item.id)}
                        id={`checkbox-group-${item.id}`}
                        label={item.name}
                        className="font-semibold text-sm"
                    />
                )}
            </Observer>

            {/* Individual Permissions */}
            <div className="grid grid-cols-1 gap-4 pl-6">
                {permissions.map((permission) => (
                    <PermissionItem
                        key={permission.id}
                        item={permission}
                        store={store}
                    />
                ))}
            </div>
        </div>
    );
}


function PermissionItem({ item, store }: { item: Permission, store: RoleUpsertStore }) {
    return (
        <Observer>
            {() => (<CheckboxItem
                onClick={() => store.togglePermission(item.id)}
                checked={store.isPermissionSelected(item.id)}
                id={`checkbox-permission-${item.id}`}
                label={item.name}
            />)}
        </Observer>
    );
}
