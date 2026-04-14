import { Bool3 } from "@/core/utils/bool3";
import type { Permission, PermissionGroup } from "@/domain/common/models/permission";
import { PageError } from "@/features/common/shared/components/page-error";
import { baseNamespace, roleMgmtNamespace } from "@/i18n/namespaces";
import { Field, FieldLabel, FieldReqMark } from "@/ui/components/field";
import { Skeleton } from "@/ui/components/skeleton";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { PermissionCheckbox } from "./permission-checkbox";
import { RoleUpsertStore, useRoleUpsertStore } from "./store";
import {
    ActionDialog,
    ActionDialogContent,
    ActionDialogFooter,
    ActionDialogHeader,
    ActionDialogTitle,
    ActionDialogBody
} from "@/ui/components/dialog/action-dialog";
import { Button } from "@/ui/components/button/button";

export function PermissionsContainer() {
    const { t } = useTranslation([roleMgmtNamespace, baseNamespace]);
    const store = useRoleUpsertStore();
    return (
        <div className="border border-strong rounded-(--input-radius) shadow-(--input-shadow)">
            <Field>
                {/* Label and Select All */}
                <div className="flex items-between border-b border-strong px-4 py-3 justify-between">
                    <FieldLabel>{t("upsert.permissions.label")} <FieldReqMark /></FieldLabel>
                    <Observer>
                        {() => {
                            const loadState = store.permissionsLoadState;
                            const disabled = store.isReadonly || !store.canEdit;
                            if (!loadState.isLoaded) {
                                return null;
                            }
                            return (<PermissionCheckbox
                                onChange={() => store.permissionsStore.toggleAllPermissions()}
                                checked={store.permissionsStore.allPermissionsState}
                                id="checkbox-permission-select-all"
                                label={t("upsert.permissions.selectAll")}
                                className="font-semibold"
                                disabled={loadState.isLoading || disabled}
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
                            return (<PageError
                                error={loadState.error}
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

            {/* Implicit Permission Dependency Dialog */}
            <Observer>
                {() => {
                    const { implicitPermissionDialogOpen, implicitPermissionInfo } = store.permissionsStore;
                    return (
                        <ActionDialog open={implicitPermissionDialogOpen} onOpenChange={(open) => {
                            if (!open) store.permissionsStore.closeImplicitPermissionDialog();
                        }}>
                            <ActionDialogContent>
                                <ActionDialogHeader>
                                    <ActionDialogTitle>{t("upsert.permissions.implicitDialog.title")}</ActionDialogTitle>
                                </ActionDialogHeader>
                                <ActionDialogBody className="px-4 py-3">
                                    <div className="space-y-3">
                                        <p className="text-sm text-muted-foreground">
                                            {t("upsert.permissions.implicitDialog.description")}
                                        </p>
                                        <ul className="list-disc list-inside space-y-1 text-sm">
                                            {implicitPermissionInfo?.dependentPermissions.map((perm) => (
                                                <li key={perm.permissionId}>{perm.name}</li>
                                            ))}
                                        </ul>
                                    </div>
                                </ActionDialogBody>
                                <ActionDialogFooter>
                                    <Button
                                        variant="default"
                                        onClick={() => store.permissionsStore.closeImplicitPermissionDialog()}
                                    >
                                        {t("upsert.permissions.implicitDialog.close")}
                                    </Button>
                                </ActionDialogFooter>
                            </ActionDialogContent>
                        </ActionDialog>
                    );
                }}
            </Observer>

            {/* Uncheck Dependency Confirmation Dialog */}
            <Observer>
                {() => {
                    const { dependencyDialogOpen, affectedPermissions } = store.permissionsStore;
                    return (
                        <ConfirmationDialog
                            open={dependencyDialogOpen}
                            onOpenChange={(open) => {
                                if (!open) store.permissionsStore.cancelUncheckPermission();
                            }}
                            title={t("upsert.permissions.dependencyDialog.title", "Confirm Uncheck")}
                            description={
                                <div className="space-y-3 mt-2">
                                    <p className="text-sm text-foreground">
                                        {t("upsert.permissions.dependencyDialog.description", "Unchecking this will also remove the following dependent permissions:")}
                                    </p>
                                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                                        {affectedPermissions.map(p => (
                                            <li key={p.permissionId}>{p.name}</li>
                                        ))}
                                    </ul>
                                </div>
                            }
                            confirmLabel={t("actions.confirm", "Confirm")}
                            cancelLabel={t("actions.cancel", { ns: baseNamespace })}
                            onConfirm={() => store.permissionsStore.confirmUncheckPermission()}
                            variant="destructive"
                        />
                    );
                }}
            </Observer>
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
                {() => {
                    const disabled = store.isReadonly || !store.canEdit;
                    return (
                        <PermissionCheckbox
                            onChange={() => permissionsStore.toggleGroupPermissions(item.permissionGroupId)}
                            checked={permissionsStore.groupSelectionState(item.permissionGroupId)}
                            id={`checkbox-group-${item.permissionGroupId}`}
                            label={item.name}
                            className="font-semibold text-sm"
                            disabled={disabled}
                        />
                    );
                }}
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
                const disabled = store.isReadonly || !store.canEdit;
                const dependencies = store.permissionsStore.getPermissionsThatThisDependsOn(item.permissionId);
                return (
                    <PermissionCheckbox
                        onChange={() => store.permissionsStore.togglePermission(item.permissionId)}
                        onImplicitClick={() => store.permissionsStore.showImplicitPermissionDialog(item.permissionId)}
                        checked={store.permissionsStore.isPermissionSelected(item.permissionId) ? Bool3.TRUE : Bool3.FALSE}
                        id={`checkbox-permission-${item.permissionId}`}
                        label={item.name}
                        isImplicit={isImplicit}
                        disabled={disabled}
                        description={item.description}
                        dependencies={dependencies}
                    />
                );
            }}
        </Observer>
    );
}
