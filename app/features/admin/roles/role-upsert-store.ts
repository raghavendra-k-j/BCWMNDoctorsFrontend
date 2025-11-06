import { AppError } from "@/core/error/app-error";
import type { Permission, PermissionGroup } from "@/domain/common/models/permission";
import { StaffRoleType } from "@/domain/common/models/staff-role-type";
import type { RoleDetail, UpsertRoleReq } from "@/domain/usermgmt/models/role-mgmt-models";
import { getAllPermissionGroups, getRoleById, upsertRole } from "@/domain/usermgmt/services/roles-services";
import { validateRoleName } from "@/domain/validation/role-validations";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { makeObservable, observable, runInAction } from "mobx";

export enum RoleUpsertMode {
    CREATE = "CREATE",
    EDIT = "EDIT",
    VIEW = "VIEW"
}

type RoleUpsertStoreProps = {
    roleId: number | null;
    onClose: () => void;
    onSave: (id: number) => void;
    mode: RoleUpsertMode;
}

export class RoleUpsertStore {


    // Props
    roleId: number | null = null;
    onClose: () => void;
    onSave: (id: number) => void;

    // Data
    roleDetail: RoleDetail | null = null;
    permissionGroups: PermissionGroup[] = [];

    // Form Fields
    name = new InputValue<string>("");
    type = new InputValue<StaffRoleType>(StaffRoleType.ADMIN);
    description = new InputValue<string>("");
    selectedPermissionIds = new Set<string>();

    // States
    mode: RoleUpsertMode;
    initLoadState: DataState<undefined> = DataState.init();
    submitState: DataState<number> = DataState.init();


    constructor({ roleId, onClose, onSave, mode }: RoleUpsertStoreProps) {
        this.roleId = roleId;
        this.onClose = onClose;
        this.onSave = onSave;
        this.mode = mode;

        makeObservable(this, {
            // States
            mode: observable,
            initLoadState: observable.ref,
            submitState: observable.ref,

            // Data
            selectedPermissionIds: observable.shallow,
        });
        this.initFormSchema();
    }

    get isCreateMode(): boolean {
        return this.mode === RoleUpsertMode.CREATE;
    }

    get isEditMode(): boolean {
        return this.mode === RoleUpsertMode.EDIT;
    }

    get isEditOrCreateMode(): boolean {
        return this.isEditMode || this.isCreateMode;
    }


    get isViewMode(): boolean {
        return this.mode === RoleUpsertMode.VIEW;
    }

    get isEditOrViewMode(): boolean {
        return this.isEditMode || this.isViewMode;
    }

    get allowedRoleTypes(): StaffRoleType[] {
        return StaffRoleType.values;
    }

    isPermissionSelected(permissionId: string): boolean {
        return this.selectedPermissionIds.has(permissionId);
    }

    async loadInitData() {
        try {
            runInAction(() => {
                this.initLoadState = DataState.loading();
            });

            // Load all permissions
            const permissionsResult = (await getAllPermissionGroups({ roleType: this.type.value })).getOrThrow();
            this.permissionGroups = permissionsResult;


            // if edit
            if (this.roleId != null) {
                // Load the Role Detail and Populate form fields
                this.roleDetail = (await getRoleById(this.roleId!)).getOrThrow();
                this.name.set(this.roleDetail.name);
                this.type.set(this.roleDetail.type);
                this.description.set(this.roleDetail.description ?? "");
            }

            runInAction(() => {
                if (this.roleDetail != null) {
                    this.roleDetail.permissions.forEach(id => this.selectedPermissionIds.add(id));
                }
                this.initLoadState = DataState.data(undefined);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            this.initLoadState = DataState.error(appError);
        }
    }

    initFormSchema() {
        this.name.validator = (value) => validateRoleName({ value: value });
    }

    togglePermission(permissionId: string) {
        runInAction(() => {
            const isCurrentlySelected = this.selectedPermissionIds.has(permissionId);

            if (isCurrentlySelected) {
                this.selectedPermissionIds.delete(permissionId);
                this.removeImplicitPermissions(permissionId);
            } else {
                this.selectedPermissionIds.add(permissionId);
                this.addImplicitPermissions(permissionId);
            }
        });
    }

    private addImplicitPermissions(permissionId: string) {
        const permission = this.findPermissionById(permissionId);
        if (!permission) return;

        permission.implicitIds.forEach(implicitId => {
            this.selectedPermissionIds.add(implicitId);
        });
    }

    private removeImplicitPermissions(permissionId: string) {
        const permission = this.findPermissionById(permissionId);
        if (!permission) return;

        permission.implicitIds.forEach(implicitId => {
            const shouldKeep = this.isImplicitlyRequiredByOthers(implicitId, permissionId);
            if (!shouldKeep) {
                this.selectedPermissionIds.delete(implicitId);
            }
        });
    }

    private isImplicitlyRequiredByOthers(implicitId: string, excludePermissionId: string): boolean {
        for (const selectedId of this.selectedPermissionIds) {
            if (selectedId === excludePermissionId) continue;

            const permission = this.findPermissionById(selectedId);
            if (permission && permission.implicitIds.includes(implicitId)) {
                return true;
            }
        }
        return false;
    }

    private findPermissionById(permissionId: string): Permission | undefined {
        for (const group of this.permissionGroups) {
            const permission = group.permissions.find(p => p.id === permissionId);
            if (permission) return permission;
        }
        return undefined;
    }

    toggleGroupPermissions(groupId: string) {
        runInAction(() => {
            const group = this.permissionGroups.find(g => g.id === groupId);
            if (!group) return;

            const groupPermissionIds = group.permissions.map(p => p.id);
            const allGroupSelected = groupPermissionIds.every(id =>
                this.selectedPermissionIds.has(id)
            );

            if (allGroupSelected) {
                groupPermissionIds.forEach(id => {
                    this.selectedPermissionIds.delete(id);
                    this.removeImplicitPermissions(id);
                });
            } else {
                groupPermissionIds.forEach(id => {
                    this.selectedPermissionIds.add(id);
                    this.addImplicitPermissions(id);
                });
            }
        });
    }

    isGroupFullySelected(groupId: string): boolean {
        const group = this.permissionGroups.find(g => g.id === groupId);
        if (!group || group.permissions.length === 0) return false;

        return group.permissions.every(p => this.selectedPermissionIds.has(p.id));
    }

    isGroupPartiallySelected(groupId: string): boolean {
        const group = this.permissionGroups.find(g => g.id === groupId);
        if (!group || group.permissions.length === 0) return false;

        const selectedCount = group.permissions.filter(p =>
            this.selectedPermissionIds.has(p.id)
        ).length;

        return selectedCount > 0 && selectedCount < group.permissions.length;
    }



    async submitForm() {
        const fields = [this.name];
        const isValid = validateInputValues(fields);
        if (!isValid) {
            toast.error("Please fix the errors in the form");
            return;
        }
        try {
            this.submitState = DataState.loading();
            const upsertReq: UpsertRoleReq = {
                id: this.roleId,
                type: this.type.value.value,
                name: this.name.value,
                description: this.description.value || null,
                permissionIds: Array.from(this.selectedPermissionIds)
            };
            const upsertResult = (await upsertRole(upsertReq)).getOrThrow();
            this.submitState = DataState.data(upsertResult);
            toast.success(`Role ${this.isEditMode ? "updated" : "created"} successfully`);
            this.onSave(upsertResult);
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            this.submitState = DataState.error(appError);
            toast.error(appError.message, {
                description: appError.description
            });
        }
    }
}