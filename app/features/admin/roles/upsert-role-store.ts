import { AppError } from "@/core/error/app-error";
import { PermissionGroupBase } from "@/domain/common/models/permission-group-base";
import { RoleDetail } from "@/domain/usermgmt/models/role-detail";
import { UpsertRoleReq } from "@/domain/usermgmt/models/upsert-role-models";
import { getAllPermissionGroups, getRoleById, upsertRole } from "@/domain/usermgmt/services/roles-services";
import { validateRoleName } from "@/domain/validation/role-validations";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { action, makeObservable, observable, runInAction } from "mobx";
import { toast } from "sonner";

export class AdminUpsertRoleStore {

    roleId: number | null = null;
    onClose: () => void;
    onSave: (id: number) => void;

    roleDetail: RoleDetail | null = null;
    permissionGroups: PermissionGroupBase[] = [];

    name = new InputValue<string>("");
    selectedPermissionIds = new Set<string>();

    initLoadState: DataState<undefined> = DataState.init();
    submitState: DataState<number> = DataState.init();

    constructor({ roleId, onClose, onSave }: { roleId: number | null, onClose: () => void, onSave: (id: number) => void }) {
        this.roleId = roleId;
        this.onClose = onClose;
        this.onSave = onSave;
        makeObservable(this, {
            selectedPermissionIds: observable.shallow,
            initLoadState: observable.ref,
            submitState: observable.ref,
            togglePermission: action,
        });
        this.initFormSchema();
    }

    get isEditMode(): boolean {
        return this.roleId !== null;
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
            let roleDetail: RoleDetail | null = null;
            if (this.isEditMode) {
                roleDetail = (await getRoleById(this.roleId!)).getOrThrow();
                this.name.set(roleDetail.name);
            }

            runInAction(() => {
                if (roleDetail != null) {
                    roleDetail.permissionIds.forEach(id => this.selectedPermissionIds.add(id));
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
            const upsertReq = new UpsertRoleReq({
                id: this.roleId,
                name: this.name.value,
                permissionIds: Array.from(this.selectedPermissionIds)
            });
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