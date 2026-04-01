import { StaffRoleType } from "@/domain/common/models/staff-role-type";
import type { RoleDetails } from "@/domain/usermgmt/models/role-mgmt-models";
import { buildNotNullValidator } from "@/domain/validation/common-validations";
import { buildRoleDescriptionValidator, buildRoleNameValidator } from "@/domain/validation/role-validations";
import { roleMgmtNamespace } from "@/i18n/namespaces";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { TFunction } from "i18next";
import { reaction } from "mobx";
import type { RoleUpsertStore } from "./store";

type RoleUpsertFormStoreProps = {
    upsertStore: RoleUpsertStore;
    t: TFunction;
}

export class RoleUpsertFormStore {

    readonly upsertStore: RoleUpsertStore;
    readonly t: TFunction;
    readonly form = new FieldsController();

    type!: FieldState<StaffRoleType | null>;
    name!: FieldState<string>;
    description!: FieldState<string>;

    constructor({ upsertStore, t }: RoleUpsertFormStoreProps) {
        this.upsertStore = upsertStore;
        this.t = t;
        this.initFields();
    }

    private initFields(): void {
        this.type = this.form.field<StaffRoleType | null>("type", StaffRoleType.STAFF, {
            validator: buildNotNullValidator(this.t("validation.typeRequired", { ns: roleMgmtNamespace })),
        });

        this.name = this.form.field<string>("name", "", {
            validator: buildRoleNameValidator(),
        });

        this.description = this.form.field<string>("description", "", {
            validator: buildRoleDescriptionValidator(),
        });

        reaction(() => this.type.value, (type) => {
            this.upsertStore.loadPermissions(type);
        });

        this.form.captureInitialState();
    }

    populateFormData(roleDetails: RoleDetails): void {
        this.type.set(roleDetails.type);
        this.name.set(roleDetails.name);
        this.description.set(roleDetails.description || "");
        this.form.captureInitialState();
    }

    get hasUnsavedChanges(): boolean {
        return this.form.hasChanges;
    }
}
