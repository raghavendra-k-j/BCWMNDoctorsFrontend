import { AppError } from "@/core/error/app-error";
import { StaffRoleType } from "@/domain/common/models/staff-role-type";
import { PermissionBase } from "@/domain/common/models/permission-base";
import { PermissionGroupBase } from "@/domain/common/models/permission-group-base";
import { EasyRetriableErrorState } from "@/features/shared/components/states/easy-retriable-error-state";
import { Button } from "@/ui/components/button";
import { Center } from "@/ui/components/center";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/ui/components/dialog";
import { Label } from "@/ui/components/label";
import { Spinner } from "@/ui/components/spinner";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useAdminRolesListStore } from "./context";
import { AdminUpsertRoleContext, useAdminUpsertRoleStore } from "./upsert-role-context";
import { AdminUpsertRoleStore } from "./upsert-role-store";
import { formatDateTime } from "@/core/utils/date-fmt";
import { Pencil } from "lucide-react";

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
        <DialogHeader className="px-6 py-4 border-b border-default">
            <div className="flex items-center justify-between">
                <DialogTitle className="text-lg font-semibold text-strong">
                    <Observer>
                        {() => <>{store.roleId ? "Role Details" : "Create Role"}</>}
                    </Observer>
                </DialogTitle>
                <Observer>
                    {() => (
                        <>
                            {store.roleId && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        const listStore = useAdminRolesListStore();
                                        listStore.isInEditMode = true;
                                    }}
                                >
                                    <Pencil className="w-4 h-4 mr-2" />
                                    Edit
                                </Button>
                            )}
                        </>
                    )}
                </Observer>
            </div>
        </DialogHeader>
        <UpsertRoleViewMain />
        <DialogFooter className="px-6 py-4 border-t border-default bg-surface">
            <Observer>
                {() => (
                    <Button variant="outline" onClick={() => store.onClose()}>
                        Close
                    </Button>
                )}
            </Observer>
        </DialogFooter>
    </>);
}


export function AdminRolesUpsertDialog() {
    const store = useAdminRolesListStore();
    return (
        <Observer>
            {() => (
                <Dialog
                    open={store.isUpsertDialogOpen}
                    onOpenChange={(isOpen) => {
                        if (!isOpen) {
                            store.closeUpsertDialog();
                        }
                    }}
                >
                    <DialogContent className="max-w-4xl max-h-[90vh] p-0 flex flex-col">
                        <UpsertRoleView
                            roleId={store.upsertRoleId}
                            onClose={() => store.closeUpsertDialog()}
                            onSave={(id: number) => {
                                store.closeUpsertDialog();
                                store.loadRolesList();
                            }}
                        />
                    </DialogContent>
                </Dialog>
            )}
        </Observer>
    );
}

function UpsertRoleViewMain() {
    const store = useAdminUpsertRoleStore();
    return (
        <div className="flex-1 overflow-y-auto px-6 py-4">
            <Observer>
                {() => {
                    if (store.initLoadState.isLoaded) {
                        return <RoleViewForm />;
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

function RoleViewForm() {
    const store = useAdminUpsertRoleStore();

    if (!store.roleDetail) {
        return null;
    }

    return (
        <div className="space-y-6">
            {/* Basic Information Section */}
            <div className="bg-surface border border-secondary rounded-lg p-5 space-y-4">
                <h3 className="text-base font-semibold text-strong mb-4">Basic Information</h3>
                
                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <Label className="text-sm font-medium text-secondary mb-1.5 block">Role Type</Label>
                        <div className="text-base text-default font-medium">{store.type.value.label}</div>
                    </div>

                    <div>
                        <Label className="text-sm font-medium text-secondary mb-1.5 block">Role Name</Label>
                        <div className="text-base text-strong font-semibold">{store.name.value}</div>
                    </div>
                </div>

                {store.description.value && (
                    <div>
                        <Label className="text-sm font-medium text-secondary mb-1.5 block">Description</Label>
                        <div className="text-base text-default leading-relaxed">{store.description.value}</div>
                    </div>
                )}
            </div>

            {/* Auditing Information Section */}
            <div className="bg-surface border border-secondary rounded-lg p-5">
                <h3 className="text-base font-semibold text-strong mb-4">Audit Information</h3>
                <div className="grid grid-cols-2 gap-6">
                    <div>
                        <Label className="text-sm font-medium text-secondary mb-1.5 block">Created At</Label>
                        <div className="text-sm text-default">
                            {formatDateTime(store.roleDetail.createdAt)}
                        </div>
                    </div>

                    {store.roleDetail.creator && (
                        <div>
                            <Label className="text-sm font-medium text-secondary mb-1.5 block">Created By</Label>
                            <div className="text-sm">
                                <div className="font-medium text-default">{store.roleDetail.creator.fullName}</div>
                                <div className="text-tertiary">{store.roleDetail.creator.email}</div>
                            </div>
                        </div>
                    )}

                    {store.roleDetail.updatedAt && (
                        <div>
                            <Label className="text-sm font-medium text-secondary mb-1.5 block">Updated At</Label>
                            <div className="text-sm text-default">
                                {formatDateTime(store.roleDetail.updatedAt)}
                            </div>
                        </div>
                    )}

                    {store.roleDetail.updater && (
                        <div>
                            <Label className="text-sm font-medium text-secondary mb-1.5 block">Updated By</Label>
                            <div className="text-sm">
                                <div className="font-medium text-default">{store.roleDetail.updater.fullName}</div>
                                <div className="text-tertiary">{store.roleDetail.updater.email}</div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Permissions Section */}
            <div className="bg-surface border border-secondary rounded-lg p-5">
                <h3 className="text-base font-semibold text-strong mb-4">Assigned Permissions</h3>
                <div className="space-y-5">
                    {store.permissionGroups.map((group: PermissionGroupBase) => (
                        <RoleGroupViewReadOnly key={group.id} group={group} />
                    ))}
                </div>
            </div>
        </div>
    );
}

function RoleGroupViewReadOnly({ group }: { group: PermissionGroupBase }) {
    const store = useAdminUpsertRoleStore();

    // Filter only selected permissions in this group
    const selectedPermissions = group.permissions.filter(p =>
        store.selectedPermissionIds.has(p.id)
    );

    if (selectedPermissions.length === 0) {
        return null;
    }

    return (
        <div className="space-y-3">
            <h4 className="text-sm font-semibold text-strong pb-2 border-b border-tertiary">{group.name}</h4>
            <div className="grid grid-cols-2 gap-3 pl-2">
                {selectedPermissions.map((permission: PermissionBase) => (
                    <div key={permission.id} className="flex items-center space-x-2.5 text-default text-sm py-1">
                        <div className="w-4 h-4 rounded border-2 border-primary bg-primary flex items-center justify-center shrink-0">
                            <svg className="w-3 h-3 text-on-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <span className="text-default leading-tight">{permission.name}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}