import { AppError } from "@/core/error/app-error";
import type { PermissionGroup } from "@/domain/common/models/permission";
import { StaffRoleType } from "@/domain/common/models/staff-role-type";
import type { RoleDetail, UpsertRoleReq } from "@/domain/usermgmt/models/role-mgmt-models";
import { getAllPermissionGroups, getRoleById, upsertRole } from "@/domain/usermgmt/services/roles-services";
import { validateRoleName } from "@/domain/validation/role-validations";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { makeObservable, observable, runInAction } from "mobx";


type AdminUpsertRoleStoreProps = {
    roleId: number | null;
    onClose: () => void;
    onSave: (id: number) => void;
    isEditMode: boolean;
}

export class AdminUpsertRoleStore {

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
    isEditMode: boolean = false;
    initLoadState: DataState<undefined> = DataState.init();
    submitState: DataState<number> = DataState.init();

    constructor({ roleId, onClose, onSave, isEditMode }: AdminUpsertRoleStoreProps) {
        this.roleId = roleId;
        this.onClose = onClose;
        this.onSave = onSave;
        this.isEditMode = isEditMode;

        makeObservable(this, {
            // States
            isEditMode: observable,
            initLoadState: observable.ref,
            submitState: observable.ref,

            // Data
            selectedPermissionIds: observable.shallow,
        });
        this.initFormSchema();
    }

    setEditMode(isEdit: boolean) {
        this.isEditMode = isEdit;
    }

    async loadInitData() {
        try {
            runInAction(() => {
                this.initLoadState = DataState.loading();
            });

            // Load all permissions
            const permissionsResult = (await getAllPermissionGroups()).getOrThrow();
            this.permissionGroups = permissionsResult;

            // if edit
            if (this.isEditMode) {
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
        if (this.selectedPermissionIds.has(permissionId)) {
            this.selectedPermissionIds.delete(permissionId);
        } else {
            this.selectedPermissionIds.add(permissionId);
        }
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