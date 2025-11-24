import { Bool3 } from "@/core/utils/bool3";
import type { Permission, PermissionGroup } from "@/domain/common/models/permission";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { Button } from "@/ui/components/button";
import { ActionDialog, ActionDialogBody, ActionDialogCloseButton, ActionDialogContent, ActionDialogFooter, ActionDialogHeader, ActionDialogTitle } from "@/ui/components/dialog/action-dialog";
import { Field, FieldLabel, FieldReqMark } from "@/ui/components/field";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { Skeleton } from "@/ui/components/skeleton";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { TextareaFormField } from "@/ui/components/textarea-field/textarea-form-field";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { PermissionCheckbox } from "./permission-checkbox";
import { RoleUpsertContext, RoleUpsertMode, RoleUpsertStore, useRoleUpsertStore } from "./store";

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
        <RoleUpsertContext.Provider value={store}>
            <ActionDialog open={true} onOpenChange={() => store.onClose()}>
                <ActionDialogContent className="max-w-2xl min-h-60 h-full max-h-[700px]">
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
        </RoleUpsertContext.Provider>
    );
}


function ModalInner() {
    const store = useRoleUpsertStore();
    const dialogTitle = store.isCreateMode ? "Create New Role" : "Edit Role";

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        store.saveRoleDetails();
    };

    return (
        <>
            {/* Header */}
            <ActionDialogHeader>
                <ActionDialogTitle>{dialogTitle}</ActionDialogTitle>
                <ActionDialogCloseButton onClose={() => store.onClose()} />
            </ActionDialogHeader>

            {/* Body */}
            <ActionDialogBody className="p-6">
                <form className="flex flex-col gap-6 flex-1" onSubmit={onSubmit} autoComplete="off">

                    {/* Role Type */}
                    <SelectFormField
                        id="input-role-type"
                        label="Type"
                        placeholder="Select role type"
                        field={store.formStore.type}
                        required
                        clearable
                        options={store.allowedRoleTypes}
                        optionLabel={(option) => option.label}
                        optionValue={(option) => option.value}
                    />

                    {/* Role Name */}
                    <TextFormField
                        id="input-role-name"
                        label="Name"
                        placeholder="Enter role name"
                        field={store.formStore.name}
                        required
                    />

                    {/* Role Description */}
                    <TextareaFormField
                        rows={2}
                        id="input-role-description"
                        label="Description"
                        placeholder="Enter role description"
                        field={store.formStore.description}
                    />

                    {/* Permissions Group */}
                    <PermissionsContainer />
                </form>
            </ActionDialogBody>


            {/* Footer */}
            <ActionDialogFooter>

                {/* Cancel Button */}
                <Button variant="outline" onClick={() => store.onClose()}>
                    Cancel
                </Button>

                {/* Save Button */}
                <Observer>
                    {() => (
                        <Button
                            loading={store.saveState.isLoading}
                            onClick={() => store.saveRoleDetails()}
                        >
                            {store.isCreateMode ? "Create Role" : "Save Changes"}
                        </Button>
                    )}
                </Observer>

            </ActionDialogFooter>
        </>
    );
}


function PermissionsContainer() {
    const store = useRoleUpsertStore();
    return (
        <div className="border border-strong rounded-(--input-radius) shadow-(--input-shadow)">
            <Field>
                {/* Label and Select All */}
                <div className="flex items-between border-b border-strong px-4 py-3 justify-between">
                    <FieldLabel>Permissions <FieldReqMark /></FieldLabel>
                    <Observer>
                        {() => {
                            const loadState = store.permissionsLoadState;
                            if (!loadState.isLoaded) {
                                return null;
                            }
                            return (<PermissionCheckbox
                                onChange={() => store.permissionsStore.toggleAllPermissions()}
                                checked={store.permissionsStore.allPermissionsState}
                                id="checkbox-permission-select-all"
                                label="Select All"
                                className="font-semibold"
                                disabled={loadState.isLoading}
                            />);
                        }}
                    </Observer>
                </div>

                {/* Permissions List or Loader/Error */}
                <Observer>
                    {() => {
                        const loadState = store.permissionsLoadState;
                        if (loadState.isLoading) {
                            return <PermissionGroupSkeleton />;
                        }
                        else if (loadState.isError) {
                            return (<AdminPageError
                                appError={loadState.error}
                                onRetry={() => store.loadPermissions(store.formStore.type.value)}
                            />);
                        }
                        else if (loadState.isLoaded) {
                            return (<PermissionsListGroup />);
                        }
                        return null;
                    }}
                </Observer>

            </Field>
        </div>
    );
}


function PermissionGroupSkeleton() {
    return (
        <div className="p-4 space-y-2">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
                <Skeleton key={idx} className="h-4" />
            ))}
        </div>
    );
}



function PermissionsListGroup() {
    const store = useRoleUpsertStore();
    return (
        <div key={store.permissionsLoadState.instanceId} className="divide-y divide-default">
            {store.permissionGroups.map((item) => (
                <PermissionGroupItem key={item.permissionGroupId} item={item} />
            ))}
        </div>
    );
}

function PermissionGroupItem({ item }: { item: PermissionGroup }) {
    const store = useRoleUpsertStore();
    const permissionsStore = store.permissionsStore;
    const permissions = item.permissions;
    return (
        <div className="space-y-3 p-4">

            {/* Group Header with Select All */}
            <Observer>
                {() => (
                    <PermissionCheckbox
                        onChange={() => permissionsStore.toggleGroupPermissions(item.permissionGroupId)}
                        checked={permissionsStore.groupSelectionState(item.permissionGroupId)}
                        id={`checkbox-group-${item.permissionGroupId}`}
                        label={item.name}
                        className="font-semibold text-sm"
                    />
                )}
            </Observer>

            {/* Individual Permissions - Responsive Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pl-6">
                {permissions.map((permission) => (
                    <PermissionItem
                        key={permission.permissionId}
                        item={permission}
                        store={store}
                    />
                ))}
            </div>

        </div>
    );
}


function PermissionItem({ item, store }: { item: Permission; store: RoleUpsertStore }) {
    return (
        <Observer>
            {() => {
                const isImplicit = store.permissionsStore.isPermissionImplicit(item.permissionId);
                return (
                    <PermissionCheckbox
                        onChange={() => store.permissionsStore.togglePermission(item.permissionId)}
                        checked={store.permissionsStore.isPermissionSelected(item.permissionId) ? Bool3.TRUE : Bool3.FALSE}
                        id={`checkbox-permission-${item.permissionId}`}
                        label={item.name}
                        isImplicit={isImplicit}
                    />
                );
            }}
        </Observer>
    );
}