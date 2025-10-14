import { PermissionBase } from "@/domain/common/models/permission-base";
import { PermissionGroupBase } from "@/domain/common/models/permission-group-base";
import { Checkbox } from "@/ui/components/checkbox";
import { Label } from "@/ui/components/label";
import { TextField } from "@/ui/components/text-field";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
import { AdminUpsertRoleContext, useAdminUpsertRoleStore } from "./context";
import { AdminUpsertRoleStore } from "./store";

export type UpsertRoleFormProps = {
    roleId: number | null;
    onSuccess: () => void;
}

export function UpsertRoleForm(props: UpsertRoleFormProps) {
    const storeRef = useRef<AdminUpsertRoleStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AdminUpsertRoleStore({
            roleId: props.roleId,
            onSuccess: props.onSuccess
        });
    }
    return (
        <AdminUpsertRoleContext.Provider value={storeRef.current}>
            <UpsertRoleFormInner />
        </AdminUpsertRoleContext.Provider>
    );
}

function UpsertRoleFormInner() {
    const store = useAdminUpsertRoleStore();

    return (
        <div className="space-y-6">
            <TextField label="Role Name" required field={store.name} placeholder="Enter role name" />

            <div className="space-y-4">
                <Label>Permissions</Label>
                <Observer>
                    {() => (
                        <div className="space-y-6">
                            {store.permissionGroups.map((group: PermissionGroupBase) => (
                                <div key={group.id} className="space-y-3">
                                    <h4 className="font-medium text-sm text-default">{group.name}</h4>
                                    <div className="space-y-2 pl-2">
                                        {group.permissions.map((permission: PermissionBase) => (
                                            <div key={permission.id} className="flex items-center space-x-2">
                                                <Checkbox
                                                    id={permission.id}
                                                    checked={store.selectedPermissionIds.has(permission.id)}
                                                    onCheckedChange={() => store.togglePermission(permission.id)}
                                                />
                                                <label
                                                    htmlFor={permission.id}
                                                    className="text-sm text-secondary cursor-pointer select-none"
                                                >
                                                    {permission.name}
                                                </label>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </Observer>
            </div>
        </div>
    );
}
