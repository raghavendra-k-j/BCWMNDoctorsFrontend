import { FieldsController } from "@/ui/forms/fields-controller";
import { FieldState } from "@/ui/forms/field-state";
import { makeAutoObservable, reaction, runInAction } from "mobx";
import { composeRules } from "@/core/validation/validator";
import * as GynacValidators from "@/domain/validation/gynac-validations";
import type { ConsultationRecord } from "../model";
import dayjs from "dayjs";

export class NextAppointmentStore {
    followUpDate!: FieldState<Date | null>;
    followUpType!: FieldState<string>;
    followUpValue!: FieldState<string>;
    nextVisitMode!: FieldState<string>;
    instructionsForNextVisit!: FieldState<string>;

    constructor(
        private form: FieldsController,
        private getVisitDate: () => Date | null
    ) {
        makeAutoObservable(this);
        this.initFields();
        this.setupReactions();
    }

    private initFields() {
        this.followUpType = this.form.field<string>("followUpType", "none", {
            validator: composeRules<string>([])
        });

        this.followUpDate = this.form.field<Date | null>("followUpDate", null, {
            validator: GynacValidators.buildFollowUpDateValidator({
                label: "Follow-up Date",
                getVisitDate: this.getVisitDate,
                isRequired: () => this.followUpType.value === "specificDate"
            })
        });

        this.followUpValue = this.form.field<string>("followUpValue", "", {
            validator: GynacValidators.buildNumberOfDaysValidator({
                label: "Number of Days/Weeks",
                isRequired: () => this.followUpType.value === "days" || this.followUpType.value === "weeks"
            })
        });

        this.nextVisitMode = this.form.field<string>("nextVisitMode", "", {
            validator: composeRules<string>([])
        });

        this.instructionsForNextVisit = this.form.field<string>("instructionsForNextVisit", "", {
            validator: GynacValidators.buildInstructionsValidator({ label: "Instructions for Next Visit" })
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
        // For all modes (add, edit, view), enforce:
        // - Required only when followUpType is "specificDate"
        // - Must be after the visit date
        // - Must not be in the past (i.e., today or a future date)
        const baseValidator = GynacValidators.buildFollowUpDateValidator({
            label: "Follow-up Date",
            getVisitDate: this.getVisitDate,
            isRequired: () => this.followUpType.value === "specificDate"
        });

        const noPastValidator = (value: Date | null) => {
            if (!value) return null;

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const checkDate = new Date(value);
            checkDate.setHours(0, 0, 0, 0);

            if (checkDate < today) {
                return "Follow-up Date cannot be in the past";
            }
            return null;
        };

        const validator = composeRules<Date | null>([
            baseValidator,
            noPastValidator
        ]);

        this.followUpDate = this.form.field<Date | null>("followUpDate", this.followUpDate.value, {
            validator
        });
    }

    private calculateFollowUpDate() {
        const type = this.followUpType.value;
        const valueStr = this.followUpValue.value;
        const visitDate = this.getVisitDate();

        if (type === "specificDate") {
            // Manual mode, do nothing
            return;
        }

        if (type === "none") {
            runInAction(() => {
                this.followUpDate.set(null);
                this.followUpValue.set("");
            });
            return;
        }

        if (!visitDate) return;

        if (!valueStr || isNaN(Number(valueStr))) {
            // Invalid input, clear date
            runInAction(() => {
                this.followUpDate.set(null);
            });
            return;
        }

        const value = parseInt(valueStr, 10);

        if (value > 0) {
            let date: dayjs.Dayjs;
            if (type === "days") {
                date = dayjs(visitDate).add(value, 'day');
            } else if (type === "weeks") {
                date = dayjs(visitDate).add(value, 'week');
            } else {
                return;
            }

            runInAction(() => {
                this.followUpDate.set(date.toDate());
            });
        } else {
            runInAction(() => {
                this.followUpDate.set(null);
            });
        }
    }

    populate(consultation: ConsultationRecord) {
        if (consultation.followUpDate) {
            try {
                // Use dayjs to avoid timezone shifts with date-only strings
                const date = dayjs(consultation.followUpDate).toDate();
                this.followUpDate.set(date);
                // If we have a date, default to "specificDate" mode so it's visible/editable
                this.followUpType.set("specificDate");
            } catch (e) {
                this.followUpDate.set(null);
                this.followUpType.set("");
            }
        } else {
            this.followUpDate.set(null);
            this.followUpType.set("");
        }

        this.followUpValue.set(consultation.followUpValue ? String(consultation.followUpValue) : "");
        this.nextVisitMode.set(consultation.followUpMode || "");
        this.instructionsForNextVisit.set(consultation.followUpInstructions || "");

        if (consultation.followUpUnit) {
            this.followUpType.set(consultation.followUpUnit);
        }
    }

    reset() {
        this.followUpDate.set(null);
        this.followUpType.set("");
        this.followUpValue.set("");
        this.nextVisitMode.set("");
        this.instructionsForNextVisit.set("");
    }
}
