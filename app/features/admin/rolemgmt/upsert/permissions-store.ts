import { Bool3 } from "@/core/utils/bool3";
import type { Permission, PermissionGroup } from "@/domain/common/models/permission";
import { action, computed, makeObservable, observable } from "mobx";
import type { RoleUpsertStore } from "./store";

//region Types
type PermissionsStoreProps = {
    upsertStore: RoleUpsertStore;
}
//endregion


//region Store
export class PermissionsStore {

    readonly upsertStore: RoleUpsertStore;

    selectedPermissionIds = new Set<string>();
    initialSelectedPermissionIds = new Set<string>();
    readonly permissionById = new Map<string, Permission>();
    readonly groupsById = new Map<string, PermissionGroup>();
    private initialPermissionIds = new Set<string>();

    dependencyDialogOpen = false;
    pendingAction: (() => void) | null = null;
    affectedPermissions: Permission[] = [];

    // State for implicit permission clicked dialog
    implicitPermissionDialogOpen = false;
    implicitPermissionInfo: { permission: Permission; dependentPermissions: Permission[] } | null = null;

    constructor({ upsertStore }: PermissionsStoreProps) {
        this.upsertStore = upsertStore;

        makeObservable(this, {
            selectedPermissionIds: observable.shallow,
            initialSelectedPermissionIds: observable.ref,
            permissionById: observable.shallow,
            groupsById: observable.shallow,
            dependencyDialogOpen: observable,
            pendingAction: observable,
            affectedPermissions: observable.shallow,
            implicitPermissionDialogOpen: observable,
            implicitPermissionInfo: observable.ref,
            areAllPermissionsSelected: computed,
            areSomePermissionsSelected: computed,
            allPermissionsState: computed,
            hasChanges: computed,
            togglePermission: action,
            toggleGroupPermissions: action,
            toggleAllPermissions: action,
            confirmUncheckPermission: action,
            cancelUncheckPermission: action,
            showImplicitPermissionDialog: action,
            closeImplicitPermissionDialog: action,
            loadPermissionGroups: action,
            loadSelectedPermissions: action,
            clear: action,
        });
    }

    //region Lifecycle
    onPermissionsLoaded(): void {
        this.loadPermissionGroups(this.upsertStore.permissionGroups);
        if (this.upsertStore.roleDetails?.permissions) {
            this.loadSelectedPermissions(Array.from(this.upsertStore.roleDetails.permissions));
        }
    }

    loadPermissionGroups(groups: PermissionGroup[]): void {
        this.groupsById.clear();
        this.permissionById.clear();

        for (const group of groups) {
            this.groupsById.set(group.permissionGroupId, group);
            for (const permission of group.permissions) {
                this.permissionById.set(permission.permissionId, permission);
            }
        }
    }

    loadSelectedPermissions(permissionIds: string[]): void {
        this.selectedPermissionIds.clear();
        permissionIds.forEach(id => this.selectedPermissionIds.add(id));
        this.initialPermissionIds = new Set(permissionIds);
    }

    clear(): void {
        this.selectedPermissionIds.clear();
        this.initialPermissionIds = new Set();
    }

    captureInitialSelection(): void {
        this.initialPermissionIds = new Set(this.selectedPermissionIds);
    }
    //endregion


    //region Queries
    isPermissionSelected(permissionId: string): boolean {
        return this.selectedPermissionIds.has(permissionId);
    }

    isPermissionImplicit(permissionId: string): boolean {
        if (!this.isPermissionSelected(permissionId)) {
            return false;
        }

        for (const selectedId of this.selectedPermissionIds) {
            if (selectedId === permissionId) continue;

            const permission = this.permissionById.get(selectedId);
            if (permission?.implicitIds?.includes(permissionId)) {
                return true;
            }
        }

        return false;
    }

    get areAllPermissionsSelected(): boolean {
        if (this.permissionById.size === 0) return false;
        
        for (const permissionId of this.permissionById.keys()) {
            if (!this.selectedPermissionIds.has(permissionId)) {
                return false;
            }
        }
        return true;
    }

    get areSomePermissionsSelected(): boolean {
        const selectedCount = this.selectedPermissionIds.size;
        const totalCount = this.permissionById.size;
        return selectedCount > 0 && selectedCount < totalCount;
    }

    get allPermissionsState(): Bool3 {
        if (this.areAllPermissionsSelected) return Bool3.TRUE;
        if (this.areSomePermissionsSelected) return Bool3.NONE;
        return Bool3.FALSE;
    }

    get hasChanges(): boolean {
        if (this.selectedPermissionIds.size !== this.initialPermissionIds.size) return true;
        for (const id of this.selectedPermissionIds) {
            if (!this.initialPermissionIds.has(id)) return true;
        }
        return false;
    }

    groupSelectionState(groupId: string): Bool3 {
        const group = this.groupsById.get(groupId);
        if (!group) return Bool3.FALSE;

        const total = group.permissions.length;
        if (total === 0) return Bool3.FALSE;

        let selectedCount = 0;
        for (const permission of group.permissions) {
            if (this.selectedPermissionIds.has(permission.permissionId)) {
                selectedCount++;
            }
        }

        if (selectedCount === 0) return Bool3.FALSE;
        if (selectedCount === total) return Bool3.TRUE;
        return Bool3.NONE;
    }

    getPermissionsThatThisDependsOn(permissionId: string): Permission[] {
        const permission = this.permissionById.get(permissionId);
        if (!permission || !permission.implicitIds) return [];

        const dependencies: Permission[] = [];
        for (const depId of permission.implicitIds) {
            const dep = this.permissionById.get(depId);
            if (dep) dependencies.push(dep);
        }
        return dependencies;
    }
    //endregion


    //region Toggle Actions
    togglePermission(permissionId: string): void {
        if (this.isPermissionSelected(permissionId)) {
            this.handleUncheck(permissionId);
        } else {
            this.handleCheck(permissionId);
        }
    }

    toggleGroupPermissions(groupId: string): void {
        const group = this.groupsById.get(groupId);
        if (!group) return;

        const state = this.groupSelectionState(groupId);

        if (state.isTrue) {
            const externalAffected = new Set<Permission>();
            const groupPermissionIds = new Set(group.permissions.map(p => p.permissionId));
            
            for (const permission of group.permissions) {
                if (this.selectedPermissionIds.has(permission.permissionId)) {
                    const affected = this.getAffectedPermissionsIfUnchecked(permission.permissionId);
                    for (const a of affected) {
                        if (!groupPermissionIds.has(a.permissionId)) {
                            externalAffected.add(a);
                        }
                    }
                }
            }

            const uncheckGroup = () => {
                for (const permission of group.permissions) {
                    if (this.selectedPermissionIds.has(permission.permissionId)) {
                        this.uncheckPermission(permission.permissionId);
                    }
                }
            };

            if (externalAffected.size > 0) {
                this.pendingAction = uncheckGroup;
                this.affectedPermissions = Array.from(externalAffected);
                this.dependencyDialogOpen = true;
            } else {
                uncheckGroup();
            }
        } else {
            for (const permission of group.permissions) {
                if (!this.selectedPermissionIds.has(permission.permissionId)) {
                    this.handleCheck(permission.permissionId);
                }
            }
        }
    }

    toggleAllPermissions(): void {
        if (this.areAllPermissionsSelected) {
            this.selectedPermissionIds.clear();
        } else {
            this.selectedPermissionIds.clear();
            for (const permissionId of this.permissionById.keys()) {
                this.handleCheck(permissionId);
            }
        }
    }
    //endregion


    //region Dependency Dialog
    confirmUncheckPermission(): void {
        if (this.pendingAction) {
            this.pendingAction();
        }
        this.closeDependencyDialog();
    }

    cancelUncheckPermission(): void {
        this.closeDependencyDialog();
    }

    private closeDependencyDialog(): void {
        this.dependencyDialogOpen = false;
        this.pendingAction = null;
        this.affectedPermissions = [];
    }
    //endregion


    //region Implicit Permission Dialog
    showImplicitPermissionDialog(permissionId: string): void {
        const permission = this.permissionById.get(permissionId);
        if (!permission) return;

        const dependentPermissions = this.getPermissionsThatDependOn(permissionId)
            .filter(p => this.selectedPermissionIds.has(p.permissionId));

        if (dependentPermissions.length > 0) {
            this.implicitPermissionInfo = {
                permission,
                dependentPermissions
            };
            this.implicitPermissionDialogOpen = true;
        }
    }

    closeImplicitPermissionDialog(): void {
        this.implicitPermissionDialogOpen = false;
        this.implicitPermissionInfo = null;
    }
    //endregion


    //region Private Helpers - Check/Uncheck
    private handleCheck(permissionId: string): void {
        this.selectedPermissionIds.add(permissionId);
        this.addImplicitPermissions(permissionId);
    }

    private handleUncheck(permissionId: string): void {
        const affected = this.getAffectedPermissionsIfUnchecked(permissionId);

        if (affected.length > 0) {
            this.pendingAction = () => this.uncheckPermission(permissionId);
            this.affectedPermissions = affected;
            this.dependencyDialogOpen = true;
        } else {
            this.uncheckPermission(permissionId);
        }
    }

    private uncheckPermission(permissionId: string): void {
        this.removeDependentPermissions(permissionId);
        this.selectedPermissionIds.delete(permissionId);
    }
    //endregion


    //region Private Helpers - Implicit Permissions
    private addImplicitPermissions(permissionId: string): void {
        const permission = this.permissionById.get(permissionId);
        if (!permission || !permission.implicitIds) return;

        for (const implicitId of permission.implicitIds) {
            if (!this.selectedPermissionIds.has(implicitId)) {
                this.selectedPermissionIds.add(implicitId);
            }
        }
    }

    //region Private Helpers - Dependencies
    private getPermissionsThatDependOn(permissionId: string): Permission[] {
        const dependentPermissions: Permission[] = [];

        for (const permission of this.permissionById.values()) {
            if (permission.implicitIds?.includes(permissionId)) {
                dependentPermissions.push(permission);
            }
        }

        return dependentPermissions;
    }

    private removeDependentPermissions(permissionId: string): void {
        const dependentPermissions = this.getPermissionsThatDependOn(permissionId);

        for (const dependent of dependentPermissions) {
            if (this.selectedPermissionIds.has(dependent.permissionId)) {
                this.removeDependentPermissions(dependent.permissionId);
                this.selectedPermissionIds.delete(dependent.permissionId);
            }
        }
    }

    private getAffectedPermissionsIfUnchecked(permissionId: string): Permission[] {
        const affected: Permission[] = [];
        const visited = new Set<string>();

        const collectAffected = (id: string) => {
            const dependents = this.getPermissionsThatDependOn(id);
            for (const dependent of dependents) {
                if (this.selectedPermissionIds.has(dependent.permissionId) && !visited.has(dependent.permissionId)) {
                    visited.add(dependent.permissionId);
                    affected.push(dependent);
                    collectAffected(dependent.permissionId);
                }
            }
        };

        collectAffected(permissionId);
        return affected;
    }
    //endregion
}
//endregion
