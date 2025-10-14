import { AppError } from "@/core/error/app-error";
import { PermissionGroupBase } from "@/domain/common/models/permission-group-base";
import { CreateRoleReq, UpdateRoleReq } from "@/domain/usermgmt/models/upsert-role-models";
import { createRole, getAllPermissionGroups, getRoleById, updateRole } from "@/domain/usermgmt/services/roles-services";
import { validateRoleName } from "@/domain/validation/role-validations";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { action, computed, makeObservable, observable } from "mobx";
import { toast } from "sonner";

type AdminUpsertRoleStoreProps = {
    roleId: number | null;
    onSuccess: (id: number) => void
}

export class AdminUpsertRoleStore {
    roleId: number | null;
    name = new InputValue<string>("");
    selectedPermissionIds = new Set<string>();

    initLoadState: DataState<undefined> = DataState.init();
    submitState: DataState<number> = DataState.init();
    permissionGroups: PermissionGroupBase[] = [];
    onSuccess: (id: number) => void

    constructor({ roleId, onSuccess }: AdminUpsertRoleStoreProps) {
        this.roleId = roleId;
        this.onSuccess = onSuccess;
        this.initFormSchema();
        makeObservable(this, {
            initLoadState: observable.ref,
            submitState: observable.ref,
            selectedPermissionIds: observable.shallow,
            isEditMode: computed,
            togglePermission: action,
        });
    }

    get isEditMode(): boolean {
        return this.roleId !== null;
    }

    resetForm() {
        this.name.clearField("");
        this.selectedPermissionIds.clear();
        this.initLoadState = DataState.init();
        this.submitState = DataState.init();
        this.permissionGroups = [];
    }

    async loadInitData() {
        try {
            this.initLoadState = DataState.loading();
            const permissionsResult = (await getAllPermissionGroups()).getOrThrow();
            this.permissionGroups = permissionsResult;
            if (this.isEditMode) {
                const roleResult = (await getRoleById(this.roleId!)).getOrThrow();
                this.name.set(roleResult.name);
                roleResult.permissionIds.forEach(id => this.selectedPermissionIds.add(id));
            }
            this.initLoadState = DataState.data(undefined);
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
        if (this.selectedPermissionIds.has(permissionId)) {
            this.selectedPermissionIds.delete(permissionId);
        } else {
            this.selectedPermissionIds.add(permissionId);
        }
    }

    async submitForm() {
        const fields = [this.name];
        const isValid = validateInputValues(fields);
        if (!isValid) return;
        try {
            this.submitState = DataState.loading();
            let roleId: number;
            if (this.isEditMode) {
                const req = new UpdateRoleReq({
                    id: this.roleId!,
                    name: this.name.value,
                    permissionIds: Array.from(this.selectedPermissionIds)
                });
                const result = (await updateRole(req)).getOrThrow();
                this.submitState = DataState.data(result.id);
                toast.success("Role updated successfully!");
                roleId = result.id;
            }
            else {
                const req = new CreateRoleReq({
                    name: this.name.value,
                    permissionIds: Array.from(this.selectedPermissionIds)
                });
                const result = (await createRole(req)).getOrThrow();
                this.submitState = DataState.data(result.id);
                toast.success("Role created successfully!");
                roleId = result.id;
            }
            this.onSuccess(roleId);
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            this.submitState = DataState.error(appError);
            toast.error(appError.message);
        }
    }
}
