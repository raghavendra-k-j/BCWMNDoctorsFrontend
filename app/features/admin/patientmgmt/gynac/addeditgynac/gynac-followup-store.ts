import { runInAction, reaction } from "mobx";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { FieldState } from "@/ui/forms/field-state";
import dayjs from "dayjs";
import * as GynacValidators from "@/domain/validation/gynac-validations";

export class GynacFollowUpStore {
    advice!: FieldState<string>;
    followUpDate!: FieldState<Date | null>;
    amountToCollect!: FieldState<string>;
    nextVisitDate!: FieldState<Date | null>;
    nextVisitMode!: FieldState<string | null>;
    followUpOption!: FieldState<string>;
    numberOfDays!: FieldState<string>;
    instructionsForNextVisit!: FieldState<string>;

    constructor(
        private form: FieldsController,
        private getVisitDate: () => Date | null
    ) {
        this.initFields();
        this.setupFollowUpDateCalculation();
    }

    private initFields() {
        this.advice = this.form.field<string>("advice", "", { validator: GynacValidators.buildPrescriptionsValidator() });
        this.followUpDate = this.form.field<Date | null>("followUpDate", null, {
            validator: GynacValidators.buildFollowUpDateValidator({
                isRequired: () => this.followUpOption.value === "specificDate",
                getVisitDate: this.getVisitDate
            })
        });
        this.amountToCollect = this.form.field<string>("amountToCollect", "", { validator: GynacValidators.buildAmountToCollectValidator() });

        this.nextVisitDate = this.form.field<Date | null>("nextVisitDate", null);
        this.nextVisitMode = this.form.field<string | null>("nextVisitMode", "in_person");
        this.followUpOption = this.form.field<string>("followUpOption", "none");
        this.numberOfDays = this.form.field<string>("numberOfDays", "", {
            validator: GynacValidators.buildNumberOfDaysValidator({
                isRequired: () => this.followUpOption.value === "days" || this.followUpOption.value === "weeks"
            })
        });
        this.instructionsForNextVisit = this.form.field<string>("instructionsForNextVisit", "", { validator: GynacValidators.buildInstructionsValidator() });
    }

    private setupFollowUpDateCalculation() {
        // Reset fields when the follow-up option changes
        reaction(
            () => this.followUpOption.value,
            () => {
                runInAction(() => {
                    this.numberOfDays.value = "";
                    this.followUpDate.value = null;
                });
            }
        );

        // Calculate follow-up date for "days" or "weeks" options
        reaction(
            () => ({
                option: this.followUpOption.value,
                num: this.numberOfDays.value,
                visitDate: this.getVisitDate()
            }),
            ({ option, num, visitDate }) => {
                if (option === "days" || option === "weeks") {
                    const n = parseInt(num);
                    if (visitDate && !isNaN(n) && n > 0) {
                        const date = new Date(visitDate);
                        if (option === "days") {
                            date.setDate(date.getDate() + n);
                        } else {
                            date.setDate(date.getDate() + n * 7);
                        }
                        runInAction(() => {
                            this.followUpDate.value = date;
                        });
                    } else {
                        runInAction(() => {
                            this.followUpDate.value = null;
                        });
                    }
                }
            }
        );
    }

    calculateFollowUpDate() {
        const option = this.followUpOption.value;
        const num = parseInt(this.numberOfDays.value);
        const visitDate = this.getVisitDate();

        if (!visitDate) return;

        if (option === "days" && num > 0) {
            this.followUpDate.value = dayjs(visitDate).add(num, "day").toDate();
        } else if (option === "weeks" && num > 0) {
            this.followUpDate.value = dayjs(visitDate).add(num, "week").toDate();
        } else if (option === "none") {
            this.followUpDate.value = null;
            this.numberOfDays.value = "";
            this.nextVisitMode.set(null);
        } else {
            if (!this.nextVisitMode.value) {
                this.nextVisitMode.set("in_person");
            }
        }

        if (option === "specificDate") {
            // Do nothing, user sets manually
        }
    }
}
