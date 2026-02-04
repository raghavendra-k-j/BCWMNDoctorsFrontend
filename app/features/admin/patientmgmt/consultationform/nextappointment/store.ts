import { FieldsController } from "@/ui/forms/fields-controller";
import { FieldState } from "@/ui/forms/field-state";
import { makeAutoObservable, reaction } from "mobx";
import { composeRules } from "@/core/validation/validator";
import {
    buildFollowUpDateValidator,
} from "@/domain/validation/consultform-validation";
import type { ConsultationRecord } from "../model";

export class NextAppointmentStore {
    followUpDate!: FieldState<Date | null>;
    followUpType!: FieldState<string>;
    followUpValue!: FieldState<string>;
    nextVisitMode!: FieldState<string>;
    instructionsForNextVisit!: FieldState<string>;

    constructor(private form: FieldsController) {
        makeAutoObservable(this);
        this.initFields();
        this.setupReactions();
    }

    private initFields() {
        this.followUpDate = this.form.field<Date | null>("followUpDate", null, {
            validator: buildFollowUpDateValidator({ label: "Follow-up Date", mode: "add" })
        });

        this.followUpType = this.form.field<string>("followUpType", "", {
            validator: composeRules<string>([])
        });

        this.followUpValue = this.form.field<string>("followUpValue", "", {
            validator: composeRules<string>([
                (value) => {
                    if (this.followUpType.value !== "date" && this.followUpType.value !== "no_followup" && value && isNaN(Number(value))) {
                        return "Must be a number";
                    }
                    return null;
                }
            ])
        });

        this.nextVisitMode = this.form.field<string>("nextVisitMode", "in_person", {
            validator: composeRules<string>([])
        });

        this.instructionsForNextVisit = this.form.field<string>("instructionsForNextVisit", "", {
            validator: composeRules<string>([])
        });
    }

    private setupReactions() {
        reaction(
            () => [this.followUpType.value, this.followUpValue.value],
            () => {
                this.calculateFollowUpDate();
            }
        );
    }

    public updateValidators(mode: "view" | "add" | "edit") {
        this.followUpDate = this.form.field<Date | null>("followUpDate", this.followUpDate.value, {
            validator: buildFollowUpDateValidator({
                label: "Follow-up Date",
                mode: mode
            })
        });
    }

    private calculateFollowUpDate() {
        const type = this.followUpType.value;
        const valueStr = this.followUpValue.value;

        if (type === "date") {
            // Manual mode, do nothing
            return;
        }

        if (type === "no_followup") {
            this.followUpDate.set(null);
            this.followUpValue.set("");
            return;
        }

        if (!valueStr || isNaN(Number(valueStr))) {
            // Invalid input, clear date
            this.followUpDate.set(null);
            return;
        }

        const value = parseInt(valueStr, 10);
        const date = new Date();

        if (type === "days") {
            date.setDate(date.getDate() + value);
        } else if (type === "weeks") {
            date.setDate(date.getDate() + (value * 7));
        }

        this.followUpDate.set(date);
    }

    populate(consultation: ConsultationRecord) {
        if (consultation.followUpDate) {
            try {
                this.followUpDate.set(new Date(consultation.followUpDate));
                // If we have a date, default to "date" mode so it's visible/editable
                this.followUpType.set("date");
            } catch (e) {
                this.followUpDate.set(null);
                this.followUpType.set("");
            }
        } else {
            this.followUpDate.set(null);
            this.followUpType.set("");
        }

        this.followUpValue.set("");
        this.nextVisitMode.set("in_person");
        this.instructionsForNextVisit.set("");
    }

    reset() {
        this.followUpDate.set(null);
        this.followUpType.set("");
        this.followUpValue.set("");
        this.nextVisitMode.set("in_person");
        this.instructionsForNextVisit.set("");
    }
}
