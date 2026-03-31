import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { PermissionGroup } from "@/domain/common/models/permission";
import { StaffRoleType } from "@/domain/common/models/staff-role-type";
import type { RoleDetails, RoleUpsertReq } from "@/domain/usermgmt/models/role-mgmt-models";
import { getAllPermissionGroups, getRoleById, upsertRole } from "@/domain/usermgmt/services/roles-services";
import type { SessionStore } from "@/features/session/store";
import { canEditRole } from "@/features/shared/permissions";
import { roleMgmtNamespace } from "@/i18n/namespaces";
import { errorToast, successToast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { RoleUpsertFormStore } from "./form-store";
import { PermissionsStore } from "./permissions-store";

//region Context and Hook
export const RoleUpsertContext = createContext<RoleUpsertStore | null>(null);

export const useRoleUpsertStore = () => {
    const store = useContext(RoleUpsertContext);
    if (!store) {
        throw new Error("useRoleUpsertStore must be used within a RoleUpsertContext.Provider");
    }
    return store;
};
//endregion


//region Types
export enum RoleUpsertMode {
    CREATE = "CREATE",
    UPDATE = "UPDATE",
    READONLY = "READONLY",
}

type RoleUpsertStoreProps = {
    roleId: string | null;
    onClose: () => void;
    onSave: (id: string) => void;
    mode: RoleUpsertMode;
    t: TFunction;
    sessionStore: SessionStore;
}
//endregion


//region Store
export class RoleUpsertStore {

    // Props
    readonly roleId: string | null;
    readonly onClose: () => void;
    readonly onSave: (id: string) => void;
    readonly mode: RoleUpsertMode;
    readonly t: TFunction;
    readonly sessionStore: SessionStore;

    // Sub-stores
    readonly formStore: RoleUpsertFormStore;
    readonly permissionsStore: PermissionsStore;

    // Data
    roleDetails: RoleDetails | null = null;
    permissionGroups: PermissionGroup[] = [];

    // State
    initLoadState: DataState<undefined> = DataState.init();
    saveState: DataState<string> = DataState.init();
    permissionsLoadState: DataState<undefined> = DataState.init();
    private hasCapturedInitialState = false;

    constructor({ roleId, onClose, onSave, mode, t, sessionStore }: RoleUpsertStoreProps) {
        this.roleId = roleId;
        this.onClose = onClose;
        this.onSave = onSave;
        this.mode = mode;
        this.t = t;
        this.sessionStore = sessionStore;

        this.formStore = new RoleUpsertFormStore({ upsertStore: this, t });
        this.permissionsStore = new PermissionsStore({ upsertStore: this });

        makeObservable(this, {
            initLoadState: observable.ref,
            saveState: observable.ref,
            permissionsLoadState: observable.ref,
        });
    }

    //region Getters
    get isCreateMode(): boolean {
        return this.mode === RoleUpsertMode.CREATE;
    }

    get isUpdateMode(): boolean {
        return this.mode === RoleUpsertMode.UPDATE;
    }

    get isReadonly(): boolean {
        return this.mode === RoleUpsertMode.READONLY;
    }

    get canEdit(): boolean {
        return canEditRole(this.sessionStore.adminUser.sessionRole);
    }

    get allowedRoleTypes(): StaffRoleType[] {
        return StaffRoleType.values;
    }

    hasUnsavedChanges(): boolean {
        if (this.isReadonly || this.saveState.isSuccess) {
            return false;
        }

        return this.formStore.hasUnsavedChanges || this.permissionsStore.hasUnsavedChanges;
    }

    //endregion


    //region Permissions Loading
    async loadPermissions(type: StaffRoleType | null) {
        if (!type) {
            this.permissionGroups = [];
            runInAction(() => {
                this.permissionsLoadState = DataState.init();
            });
            return;
        }
        try {
            runInAction(() => {
                this.permissionsLoadState = DataState.loading();
            });
            const permissionGroups = (await getAllPermissionGroups({ roleType: type })).getOrThrow();
            this.permissionGroups = permissionGroups;
            runInAction(() => {
                this.permissionsLoadState = DataState.data(undefined);
            });
            this.permissionsStore.onPermissionsLoaded();
            this.captureInitialStateIfNeeded();
        }
        catch (error) {
            logger.error("Failed to load permission groups on role type change", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.permissionsLoadState = DataState.error(appError);
            });
        }
    }
    //endregion


    //region Load RoleDetails
    async loadInitData() {
        if (this.roleId == null) {
            // Create mode, no role details to load
            runInAction(() => {
                this.initLoadState = DataState.data(undefined);
            });
            this.loadPermissions(this.formStore.type.value);
            return;
        }

        try {
            runInAction(() => {
                this.initLoadState = DataState.loading();
            });
            const roleDetails = (await getRoleById(this.roleId)).getOrThrow();
            this.roleDetails = roleDetails;
            runInAction(() => {
                this.initLoadState = DataState.data(undefined);
            });
            this.formStore.populateFormData(roleDetails);
            this.loadPermissions(roleDetails.type);
        }
        catch (error) {
            logger.error("Failed to load role details", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initLoadState = DataState.error(appError);
            });
        }
    }
    //endregion

    private captureInitialStateIfNeeded(): void {
        if (this.hasCapturedInitialState) {
            return;
        }

        this.formStore.form.captureInitialState();
        this.permissionsStore.captureInitialSelection();
        this.hasCapturedInitialState = true;
    }




    //region Form Validation and Saving
    validateForm(): boolean {
        const isFormValid = this.formStore.form.validateForm();
        if (!isFormValid) {
            errorToast(this.t("validation.formErrors", { ns: roleMgmtNamespace }));
            return false;
        }
        const isPermissionsValid = this.permissionsStore.selectedPermissionIds.size > 0;
        if (!isPermissionsValid) {
            errorToast(this.t("validation.permissionsRequired", { ns: roleMgmtNamespace }));
            return false;
        }
        return true;
    }

    async saveRoleDetails() {
        if (this.isReadonly) {
            return;
        }
        const isValid = this.validateForm();
        if (!isValid) {
            return;
        }
        try {
            runInAction(() => {
                this.saveState = DataState.init();
            });
            const formStore = this.formStore;
            const upsertReq: RoleUpsertReq = {
                roleId: this.roleId,
                type: formStore.type.value!.value,
                name: formStore.name.value,
                description: formStore.description.value,
                permissionIds: Array.from(this.permissionsStore.selectedPermissionIds)
            };
            const upsertResult = (await upsertRole(upsertReq)).getOrThrow();

            runInAction(() => {
                this.saveState = DataState.data(upsertResult);
            });

            this.onSave(upsertResult);

            const successMessage = this.isUpdateMode ? 
                this.t('upsert.messages.updated', { ns: roleMgmtNamespace }) : 
                this.t('upsert.messages.created', { ns: roleMgmtNamespace });
            successToast(successMessage);
        }
        catch (error) {
            logger.error("Failed to save role details", error);
            const appError = toAppError(error);
            this.saveState = DataState.error(appError);
            errorToast(appError.message, {
                description: appError.description
            });
        }
    }
    //endregion
}
