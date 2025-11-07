import { AppError } from "@/core/error/app-error";
import type { PermissionGroup } from "@/domain/common/models/permission";
import { StaffRoleType } from "@/domain/common/models/staff-role-type";
import type { RoleDetail, UpsertRoleReq } from "@/domain/usermgmt/models/role-mgmt-models";
import { getAllPermissionGroups, getRoleById, upsertRole } from "@/domain/usermgmt/services/roles-services";
import { roleMgmtNamespace } from "@/i18n/namespaces";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { makeObservable, observable, runInAction, reaction } from "mobx";
import type { TFunction } from "i18next";
import { RoleUpsertFormState } from "./role-upsert-form-state";

export enum RoleUpsertMode {
    CREATE = "CREATE",
    EDIT = "EDIT"
}

type RoleUpsertStoreProps = {
    roleId: number | null;
    onClose: () => void;
    onSave: (id: number) => void;
    mode: RoleUpsertMode;
    t: TFunction;
}

export class RoleUpsertStore {
    roleId: number | null = null;
    onClose: () => void;
    onSave: (id: number) => void;
    t: TFunction;

    roleDetail: RoleDetail | null = null;
    permissionGroups: PermissionGroup[] = [];

    mode: RoleUpsertMode;
    initLoadState: DataState<undefined> = DataState.init();
    submitState: DataState<number> = DataState.init();
    permissionsLoadState: DataState<undefined> = DataState.init();

    formState: RoleUpsertFormState;

    constructor({ roleId, onClose, onSave, mode, t }: RoleUpsertStoreProps) {
        this.roleId = roleId;
        this.onClose = onClose;
        this.onSave = onSave;
        this.mode = mode;
        this.t = t;

        makeObservable(this, {
            mode: observable,
            initLoadState: observable.ref,
            submitState: observable.ref,
            permissionsLoadState: observable.ref,
            formState: observable.ref,
        });
        
        this.formState = new RoleUpsertFormState(this);
        
        // Set up reaction to reload permissions when role type changes
        reaction(
            () => this.formState.type.value,
            (newRoleType) => {
                // Only reload if we're in create mode and permissions have been initially loaded
                if (this.isCreateMode && this.initLoadState.isLoaded) {
                    this.reloadPermissions();
                }
            }
        );
    }

    get isCreateMode(): boolean {
        return this.mode === RoleUpsertMode.CREATE;
    }

    get isEditMode(): boolean {
        return this.mode === RoleUpsertMode.EDIT;
    }

    get allowedRoleTypes(): StaffRoleType[] {
        return StaffRoleType.values;
    }

    async loadInitData() {
        try {
            runInAction(() => {
                this.initLoadState = DataState.loading();
            });

            const permissionsResult = (await getAllPermissionGroups({ roleType: this.formState.type.value })).getOrThrow();
            this.permissionGroups = permissionsResult;
            this.formState.setupCache();

            if (this.roleId != null) {
                this.roleDetail = (await getRoleById(this.roleId)).getOrThrow();
                this.formState.name.set(this.roleDetail.name);
                this.formState.type.set(this.roleDetail.type);
                this.formState.description.set(this.roleDetail.description ?? "");
            }

            runInAction(() => {
                if (this.roleDetail != null) {
                    this.roleDetail.permissions.forEach(id => this.formState.selectedPermissionIds.add(id));
                }
                this.initLoadState = DataState.data(undefined);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            this.initLoadState = DataState.error(appError);
        }
    }

    async reloadPermissions() {
        try {
            runInAction(() => {
                this.permissionsLoadState = DataState.loading();
            });

            const permissionsResult = (await getAllPermissionGroups({ roleType: this.formState.type.value })).getOrThrow();
            
            runInAction(() => {
                // Clear existing permissions selection
                this.formState.selectedPermissionIds.clear();
                
                // Update permission groups
                this.permissionGroups = permissionsResult;
                
                // Rebuild cache with new permissions (setupCache now clears internally)
                this.formState.setupCache();
                
                this.permissionsLoadState = DataState.data(undefined);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.permissionsLoadState = DataState.error(appError);
            });
            toast.error(appError.message, {
                description: appError.description
            });
        }
    }

    async saveRoleDetails() {
        const fields = [this.formState.name, this.formState.description];
        const isValid = validateInputValues(fields);
        
        const permissionsError = this.formState.validatePermissions();
        if (permissionsError) {
            toast.error(permissionsError);
            return;
        }
        
        if (!isValid) {
            toast.error(this.t('roles_validation_form_errors', { ns: roleMgmtNamespace }));
            return;
        }
        
        try {
            this.submitState = DataState.loading();
            const upsertReq: UpsertRoleReq = {
                id: this.roleId,
                type: this.formState.type.value.value,
                name: this.formState.name.value,
                description: this.formState.description.value || null,
                permissionIds: Array.from(this.formState.selectedPermissionIds)
            };
            const upsertResult = (await upsertRole(upsertReq)).getOrThrow();
            this.submitState = DataState.data(upsertResult);
            
            const successKey = this.isEditMode ? 'roles_message_success_updated' : 'roles_message_success_created';
            toast.success(this.t(successKey, { ns: roleMgmtNamespace }));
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