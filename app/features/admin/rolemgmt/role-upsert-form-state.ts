import { Bool3 } from "@/core/utils/bool3";
import type { Permission, PermissionGroup } from "@/domain/common/models/permission";
import { StaffRoleType } from "@/domain/common/models/staff-role-type";
import { validateRoleName, validateRoleDescription, validateRolePermissions } from "@/domain/validation/role-validations";
import { InputValue } from "@/ui/utils/input-value";
import { makeObservable, observable, computed } from "mobx";
import type { RoleUpsertStore } from "./role-upsert-store";
import { FormController } from "@/ui/utils/form-controller";

export class RoleUpsertFormState {
    readonly upsertStore: RoleUpsertStore;

    name = new InputValue<string>("");
    type = new InputValue<StaffRoleType>(StaffRoleType.ADMIN);
    description = new InputValue<string>("");
    selectedPermissionIds = new Set<string>();

    readonly permissionById = new Map<string, Permission>();
    readonly groupsById = new Map<string, PermissionGroup>();
    formController = new FormController();

    constructor(upsertStore: RoleUpsertStore) {
        this.upsertStore = upsertStore;
        makeObservable(this, {
            selectedPermissionIds: observable.shallow,
            areAllPermissionsSelected: computed,
            areSomePermissionsSelected: computed,
        });
        this.initValidators();
    }

    initValidators() {
        const t = this.upsertStore.t;
        this.name.validator = (value) => validateRoleName(value, t);
        this.description.validator = (value) => {
            if (value.trim().length === 0) return null;
            return validateRoleDescription(value, t);
        };
    }

    setupCache() {
        this.groupsById.clear();
        this.permissionById.clear();
        
        for (const group of this.upsertStore.permissionGroups) {
            this.groupsById.set(group.id, group);
            for (const p of group.permissions) {
                this.permissionById.set(p.id, p);
            }
        }
    }

    validatePermissions(): string | null {
        return validateRolePermissions(this.selectedPermissionIds, this.upsertStore.t);
    }

    isPermissionSelected(permissionId: string): boolean {
        return this.selectedPermissionIds.has(permissionId);
    }

    togglePermission(permissionId: string): void {
        if (this.isPermissionSelected(permissionId)) {
            this.selectedPermissionIds.delete(permissionId);
            this.removeImplicitPermissions(permissionId);
        } else {
            this.selectedPermissionIds.add(permissionId);
            this.addImplicitPermissions(permissionId);
        }
    }

    toggleGroupPermissions(groupId: string): void {
        const group = this.groupsById.get(groupId);
        if (!group) return;

        const state = this.groupSelectionState(groupId);
        const groupPermissionIds = group.permissions.map(p => p.id);

        if (state.isTrue) {
            for (const id of groupPermissionIds) {
                this.selectedPermissionIds.delete(id);
                this.removeImplicitPermissions(id);
            }
        } else {
            for (const id of groupPermissionIds) {
                if (!this.selectedPermissionIds.has(id)) {
                    this.selectedPermissionIds.add(id);
                    this.addImplicitPermissions(id);
                }
            }
        }
    }

    groupSelectionState(groupId: string): Bool3 {
        const group = this.groupsById.get(groupId);
        if (!group) return Bool3.FALSE;

        const total = group.permissions.length;
        if (total === 0) return Bool3.FALSE;

        let selectedCount = 0;
        for (const p of group.permissions) {
            if (this.selectedPermissionIds.has(p.id)) selectedCount++;
        }

        if (selectedCount === 0) return Bool3.FALSE;
        if (selectedCount === total) return Bool3.TRUE;
        return Bool3.NONE;
    }

    isGroupFullySelected(groupId: string): boolean {
        return this.groupSelectionState(groupId).isTrue;
    }

    isGroupPartiallySelected(groupId: string): boolean {
        return this.groupSelectionState(groupId).isNone;
    }

    get areAllPermissionsSelected(): boolean {
        if (this.permissionById.size === 0) return false;
        return this.selectedPermissionIds.size === this.permissionById.size;
    }

    get areSomePermissionsSelected(): boolean {
        const selectedCount = this.selectedPermissionIds.size;
        const totalCount = this.permissionById.size;
        return selectedCount > 0 && selectedCount < totalCount;
    }

    toggleAllPermissions(): void {
        if (this.areAllPermissionsSelected) {
            this.selectedPermissionIds.clear();
        } else {
            this.selectAllPermissions();
        }
    }

    clear(): void {
        this.selectedPermissionIds.clear();
        this.name.set("");
        this.type.set(StaffRoleType.ADMIN);
        this.description.set("");
    }

    private getPermission(permissionId: string): Permission | undefined {
        return this.permissionById.get(permissionId);
    }

    private addImplicitPermissions(permissionId: string): void {
        const permission = this.getPermission(permissionId);
        if (!permission) return;

        for (const implicitId of permission.implicitIds ?? []) {
            this.selectedPermissionIds.add(implicitId);
        }
    }

    private removeImplicitPermissions(permissionId: string): void {
        const permission = this.getPermission(permissionId);
        if (!permission) return;
        for (const implicitId of permission.implicitIds) {
            if (!this.isImplicitlyRequiredByOthers(implicitId, permissionId)) {
                this.selectedPermissionIds.delete(implicitId);
            }
        }
    }

    private isImplicitlyRequiredByOthers(implicitId: string, excludePermissionId: string): boolean {
        for (const selectedId of this.selectedPermissionIds) {
            if (selectedId === excludePermissionId) continue;
            const p = this.getPermission(selectedId);
            if (p && p.implicitIds.includes(implicitId)) {
                return true;
            }
        }
        return false;
    }

    selectAllPermissions(): void {
        for (const permissionId of this.permissionById.keys()) {
            this.selectedPermissionIds.add(permissionId);
        }
    }
}
