import { AppError } from "@/core/error/app-error";
import { PermissionBase } from "@/domain/common/models/permission-base";
import { PermissionGroupBase } from "@/domain/common/models/permission-group-base";
import { QuickDrawerFooter, QuickDrawerHeader } from "@/features/shared/components/admin-containers/quick-drawer";
import { EasyRetriableErrorState } from "@/features/shared/components/states/easy-retriable-error-state";
import { Button } from "@/ui/components/button";
import { Center } from "@/ui/components/center";
import { Checkbox } from "@/ui/components/checkbox";
import { Drawer, DrawerContent } from "@/ui/components/drawer";
import { Label } from "@/ui/components/label";
import { Spinner } from "@/ui/components/spinner";
import { TextField } from "@/ui/components/text-field";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useAdminRolesListStore } from "./context";
import { AdminUpsertRoleContext, useAdminUpsertRoleStore } from "./upsert-role-context";
import { AdminUpsertRoleStore } from "./upsert-role-store";

export type UpsertRoleViewProps = {
    roleId: number | null;
    onClose: () => void;
    onSave: (id: number) => void;
}

export function UpsertRoleView(props: UpsertRoleViewProps) {
    const store = useRef<AdminUpsertRoleStore | null>(null);
    if (!store.current) {
        store.current = new AdminUpsertRoleStore({
            roleId: props.roleId,
            onClose: props.onClose,
            onSave: props.onSave
        });
    }
    return (<AdminUpsertRoleContext.Provider value={store.current}>
        <UpsertRoleViewInner />
    </AdminUpsertRoleContext.Provider>);
}


function UpsertRoleViewInner() {
    const store = useAdminUpsertRoleStore();
    useEffect(() => {
        store.loadInitData();
    }, [store.roleId]);

    return (<>
        <QuickDrawerHeader
            title={store.roleId ? "Edit Role" : "Create Role"}
        />
        <UpsertRoleViewMain />
        <QuickDrawerFooter>
            <Button variant="outline" onClick={() => store.onClose()}>Cancel</Button>
            <Observer>
                {() => (<Button
                    loading={store.submitState.isLoading}
                    onClick={() => store.submitForm()}>
                    Save
                </Button>)}
            </Observer>
        </QuickDrawerFooter>
    </>);
}


export function AdminRolesUpsertDrawer() {
    const store = useAdminRolesListStore();
    return (
        <Observer>
            {() => (
                <Drawer
                    direction="right"
                    open={store.isUpsertDrawerOpen}
                    onOpenChange={(isOpen) => {
                        if (!isOpen) {
                            store.closeUpsertDrawer();
                        }
                    }}
                >
                    <DrawerContent>
                        <UpsertRoleView
                            roleId={store.upsertRoleId}
                            onClose={() => store.closeUpsertDrawer()}
                            onSave={(id: number) => {
                                store.closeUpsertDrawer();
                                store.loadRolesList();
                            }}
                        />
                    </DrawerContent>
                </Drawer>
            )}
        </Observer>
    );
}

function UpsertRoleViewMain() {
    const store = useAdminUpsertRoleStore();
    return (
        <div className="p-6 flex-1 overflow-y-auto">
            <Observer>
                {() => {
                    if (store.initLoadState.isLoaded) {
                        return <RoleForm />;
                    }
                    else if (store.initLoadState.isError) {
                        const appError = AppError.fromAny(store.initLoadState.error);
                        return (
                            <Center className="h-full">
                                <EasyRetriableErrorState
                                    error={appError}
                                    onClickRetry={() => store.loadInitData()}
                                />
                            </Center>
                        );
                    }
                    return (
                        <Center className="h-full">
                            <Spinner />
                        </Center>
                    );
                }}
            </Observer>
        </div>
    );
}

function RoleForm() {
    const store = useAdminUpsertRoleStore();
    return (
        <div>
            <TextField
                label="Role Name"
                required
                field={store.name}
                placeholder="Enter role name"
            />
            <div className="flex flex-col gap-4 mt-6">
                <Label className="font-semibold text-base cursor-auto">Permissions</Label>
                <Observer>
                    {() => (
                        <div className="space-y-6">
                            {store.permissionGroups.map((group: PermissionGroupBase) => (
                                <RoleGroupView key={group.id} group={group} />
                            ))}
                        </div>
                    )}
                </Observer>
            </div>
        </div>
    );
}

function RoleGroupView({ group }: { group: PermissionGroupBase }) {
    return (
        <div className="space-y-3">
            <h4 className="font-semibold text-sm text-default">{group.name}</h4>
            <div className="space-y-2 pl-2">
                {group.permissions.map((permission: PermissionBase) => (
                    <RoleItemView
                        key={permission.id}
                        permission={permission}
                    />
                ))}
            </div>
        </div>
    );
}

function RoleItemView({ permission }: { permission: PermissionBase }) {
    const store = useAdminUpsertRoleStore();
    return (
        <Observer>
            {() => (
                <div className="flex items-center space-x-3 text-default text-base-m">
                    <Checkbox
                        id={permission.id}
                        checked={store.selectedPermissionIds.has(permission.id)}
                        onCheckedChange={() => store.togglePermission(permission.id)}
                    />
                    <label
                        htmlFor={permission.id}
                        className="cursor-pointer select-none"
                    >
                        {permission.name}
                    </label>
                </div>
            )}
        </Observer>
    );
}