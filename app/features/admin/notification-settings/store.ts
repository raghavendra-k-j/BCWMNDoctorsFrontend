import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { makeObservable, observable } from "mobx";
import { toast } from "sonner";

export class AdminNotificationSettingsStore {
    // Add fields as needed for notification settings
    emailEnabled = new InputValue<boolean>(true);
    smsEnabled = new InputValue<boolean>(true);
    whatsappEnabled = new InputValue<boolean>(false);

    submitState: DataState<number> = DataState.init();

    constructor() {
        makeObservable(this, {
            submitState: observable.ref,
        });
    }

    async submitForm() {
        // Placeholder for save logic
        return new Promise<void>((resolve) => {
            setTimeout(() => {
                resolve();
            }, 1000); // Dummy delay
        });
    }
}