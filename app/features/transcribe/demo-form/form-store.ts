import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { buildFullNameValidator, buildEmailValidator, buildPhoneValidator, buildStringValidator } from "@/domain/validation/common-validations";
import { makeAutoObservable } from "mobx";
import type { JsonObject } from "@/core/types/json";

// Forward reference type to avoid circular dependency
import type { DemoFormStore } from "./store";

//region Types
export type DemoFormStoreProps = {
    parentStore: DemoFormStore;
}
//endregion

//region Store
export class DemoFormFieldsStore {

    parentStore: DemoFormStore;

    form = new FieldsController();

    // Form Fields
    name!: FieldState<string>;
    email!: FieldState<string>;
    phone!: FieldState<string>;
    message!: FieldState<string>;

    constructor(props: DemoFormStoreProps) {
        this.parentStore = props.parentStore;
        this.initFormFields();
        makeAutoObservable(this);
    }

    //region Form Initialization
    private initFormFields(): void {
        this.name = this.form.field<string>("name", "", {
            validator: buildFullNameValidator({
                label: "Name",
                required: () => true
            }),
        });

        this.email = this.form.field<string>("email", "", {
            validator: buildEmailValidator({
                label: "Email",
                required: () => true
            }),
        });

        this.phone = this.form.field<string>("phone", "", {
            validator: buildPhoneValidator({
                label: "Phone",
                required: () => false
            }),
        });

        this.message = this.form.field<string>("message", "", {
            validator: buildStringValidator({
                label: "Message",
                required: () => false,
                maxLength: 500
            }),
        });

        this.form.captureInitialState();
    }
    //endregion

    //region Form Actions
    clearForm(): void {
        this.name.set("");
        this.email.set("");
        this.phone.set("");
        this.message.set("");
        this.form.captureInitialState();
    }

    getFormValues(): { name: string; email: string; phone: string; message: string } {
        return {
            name: this.name.value.trim(),
            email: this.email.value.trim(),
            phone: this.phone.value.trim(),
            message: this.message.value.trim(),
        };
    }

    /**
     * Populates form fields from transcribed JSON data.
     * @param data The JSON object from transcription
     */
    populateFromTranscription(data: JsonObject): void {
        if (data.name && typeof data.name === "string") {
            this.name.set(data.name);
        }
        if (data.email && typeof data.email === "string") {
            this.email.set(data.email);
        }
        if (data.phone && typeof data.phone === "string") {
            this.phone.set(data.phone);
        }
        if (data.message && typeof data.message === "string") {
            this.message.set(data.message);
        }
    }
    //endregion
}
//endregion
