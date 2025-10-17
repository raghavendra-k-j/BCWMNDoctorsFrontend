import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { makeObservable, observable } from "mobx";
import { toast } from "sonner";

export class AdminNewPatientStore {
    hospitalId = new InputValue<string>("");
    fullName = new InputValue<string>("");
    dateOfBirth = new InputValue<string>("");
    phone = new InputValue<string>("");
    whatsappNumber = new InputValue<string>("");
    emailAddress = new InputValue<string>("");
    address = new InputValue<string>("");
    city = new InputValue<string>("");
    state = new InputValue<string>("");
    country = new InputValue<string>("");
    emergencyContactName = new InputValue<string>("");
    emergencyContactPhone = new InputValue<string>("");
    emergencyContactRelationship = new InputValue<string>("");

    submitState: DataState<number> = DataState.init();

    constructor() {
        makeObservable(this, {
            submitState: observable.ref,
        });
    }

    async submitForm() {
        // Leave the save method empty with promise for delay
        return new Promise<void>((resolve) => {
            setTimeout(() => {
                resolve();
            }, 1000); // Dummy delay
        });
    }
}