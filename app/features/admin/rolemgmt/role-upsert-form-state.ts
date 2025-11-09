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

    // Dependency dialog state
    dependencyDialogOpen = false;
    pendingPermissionId: string | null = null;
    affectedPermissions: Permission[] = [];

    constructor(upsertStore: RoleUpsertStore) {
        this.upsertStore = upsertStore;
        makeObservable(this, {
            selectedPermissionIds: observable.shallow,
            areAllPermissionsSelected: computed,
            areSomePermissionsSelected: computed,
            dependencyDialogOpen: observable,
            pendingPermissionId: observable,
            affectedPermissions: observable.shallow,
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

    /**
     * Check if a permission is selected as an implicit dependency (not directly selected)
     */
    isPermissionImplicit(permissionId: string): boolean {
        if (!this.isPermissionSelected(permissionId)) {
            return false;
        }

        // Check if this permission is in the implicitIds of any selected permission
        for (const selectedId of this.selectedPermissionIds) {
            if (selectedId === permissionId) {
                continue; // Skip if checking itself
            }
            const permission = this.permissionById.get(selectedId);
            if (permission && permission.implicitIds.includes(permissionId)) {
                return true;
            }
        }

        return false;
    }

    togglePermission(permissionId: string): void {
        if (this.isPermissionSelected(permissionId)) {
            // Check if unchecking would affect other permissions
            const affected = this.getAffectedPermissionsIfUnchecked(permissionId);
            
            if (affected.length > 0) {
                // Show confirmation dialog
                this.pendingPermissionId = permissionId;
                this.affectedPermissions = affected;
                this.dependencyDialogOpen = true;
            } else {
                // No dependencies, directly uncheck
                this.uncheckPermission(permissionId);
            }
        } else {
            this.selectedPermissionIds.add(permissionId);
            this.addImplicitPermissions(permissionId);
        }
    }

    /**
     * Confirm and proceed with unchecking a permission and its dependents
     */
    confirmUncheckPermission(): void {
        if (this.pendingPermissionId) {
            this.uncheckPermission(this.pendingPermissionId);
        }
        this.closeDependencyDialog();
    }

    /**
     * Cancel unchecking a permission
     */
    cancelUncheckPermission(): void {
        this.closeDependencyDialog();
    }

    /**
     * Close the dependency dialog and reset state
     */
    private closeDependencyDialog(): void {
        this.dependencyDialogOpen = false;
        this.pendingPermissionId = null;
        this.affectedPermissions = [];
    }

    /**
     * Actually uncheck the permission (called after confirmation or if no dependencies)
     */
    private uncheckPermission(permissionId: string): void {
        // First remove permissions that depend on this one
        this.removeDependentPermissions(permissionId);
        // Then remove this permission
        this.selectedPermissionIds.delete(permissionId);
        // Finally remove its implicit permissions (if they're not needed by others)
        this.removeImplicitPermissions(permissionId);
    }

    toggleGroupPermissions(groupId: string): void {
        const group = this.groupsById.get(groupId);
        if (!group) return;

        const state = this.groupSelectionState(groupId);
        const groupPermissionIds = group.permissions.map(p => p.id);

        if (state.isTrue) {
            // When unchecking a group, remove all permissions in the group
            // and their dependents
            for (const id of groupPermissionIds) {
                this.removeDependentPermissions(id);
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

    /**
     * Get all permissions that depend on the given permission
     * (i.e., permissions that have this permissionId in their implicitIds)
     */
    getPermissionsThatDependOn(permissionId: string): Permission[] {
        const dependentPermissions: Permission[] = [];
        
        for (const permission of this.permissionById.values()) {
            if (permission.implicitIds.includes(permissionId)) {
                dependentPermissions.push(permission);
            }
        }
        
        return dependentPermissions;
    }

    /**
     * Recursively remove all permissions that depend on the given permission
     */
    private removeDependentPermissions(permissionId: string): void {
        const dependentPermissions = this.getPermissionsThatDependOn(permissionId);
        
        for (const dependent of dependentPermissions) {
            if (this.selectedPermissionIds.has(dependent.id)) {
                // Recursively remove permissions that depend on this dependent permission
                this.removeDependentPermissions(dependent.id);
                // Remove the dependent permission itself
                this.selectedPermissionIds.delete(dependent.id);
                // Remove its implicit permissions (if not needed by others)
                this.removeImplicitPermissions(dependent.id);
            }
        }
    }

    /**
     * Check if unchecking this permission would affect other selected permissions
     */
    hasSelectedDependents(permissionId: string): boolean {
        const dependents = this.getPermissionsThatDependOn(permissionId);
        return dependents.some(dep => this.selectedPermissionIds.has(dep.id));
    }

    /**
     * Get list of selected permissions that would be affected if this permission is unchecked
     */
    getAffectedPermissionsIfUnchecked(permissionId: string): Permission[] {
        const affected: Permission[] = [];
        const visited = new Set<string>();

        const collectAffected = (id: string) => {
            const dependents = this.getPermissionsThatDependOn(id);
            for (const dependent of dependents) {
                if (this.selectedPermissionIds.has(dependent.id) && !visited.has(dependent.id)) {
                    visited.add(dependent.id);
                    affected.push(dependent);
                    // Recursively collect permissions that depend on this dependent
                    collectAffected(dependent.id);
                }
            }
        };

        collectAffected(permissionId);
        return affected;
    }
}
