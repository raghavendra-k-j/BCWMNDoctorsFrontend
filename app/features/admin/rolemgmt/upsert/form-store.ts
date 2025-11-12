import { StaffRoleType } from "@/domain/common/models/staff-role-type";
import type { RoleDetails } from "@/domain/usermgmt/models/role-mgmt-models";
import { buildNotNullValidator } from "@/domain/validation/common-validations";
import { buildRoleDescriptionValidator, buildRoleNameValidator } from "@/domain/validation/role-validations";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { RoleUpsertStore } from "./store";
import { reaction } from "mobx";
import { boolean } from "zod";

type RoleUpsertFormStoreProps = {
    upsertStore: RoleUpsertStore;
}

export class RoleUpsertFormStore {

    readonly upsertStore: RoleUpsertStore;
    readonly form = new FieldsController();

    type!: FieldState<StaffRoleType | null>;
    name!: FieldState<string>;
    description!: FieldState<string>;

    constructor({ upsertStore }: RoleUpsertFormStoreProps) {
        this.upsertStore = upsertStore;
        this.initFields();
    }

    private initFields(): void {
        this.type = this.form.field<StaffRoleType | null>("type", StaffRoleType.ADMIN, {
            validator: buildNotNullValidator("Role type is required"),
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
    }

    populateFormData(roleDetails: RoleDetails): void {
        this.type.set(roleDetails.type);
        this.name.set(roleDetails.name);
        this.description.set(roleDetails.description || "");
    }

}
