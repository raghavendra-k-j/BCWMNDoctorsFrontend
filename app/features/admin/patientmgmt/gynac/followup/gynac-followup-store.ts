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
    isInPerson!: FieldState<boolean>;
    isOnline!: FieldState<boolean>;
    followUpUnit!: FieldState<string>;
    followUpValue!: FieldState<string>;
    instructionsForNextVisit!: FieldState<string>;

    constructor(
        private form: FieldsController,
        private getVisitDate: () => Date | null
    ) {
        this.initFields();
        // this.setupFollowUpDateCalculation();
        this.setupFollowUpDateCalculation();
    }

    setFollowUpUnit(unit: string) {
        runInAction(() => {
            if (this.followUpUnit.value !== unit) {
                this.followUpUnit.set(unit);
                this.followUpValue.set("");
                this.followUpValue.clearError();
                this.followUpDate.set(null);
                this.followUpDate.clearError();
            }
        });
    }

    private initFields() {
        this.advice = this.form.field<string>("advice", "", { validator: GynacValidators.buildPrescriptionsValidator() });
        this.followUpDate = this.form.field<Date | null>("followUpDate", null, {
            validator: GynacValidators.buildFollowUpDateValidator({
                isRequired: () => this.followUpUnit.value === "specificDate",
                getVisitDate: this.getVisitDate
            })
        });
        this.amountToCollect = this.form.field<string>("amountToCollect", "", { validator: GynacValidators.buildAmountToCollectValidator() });

        this.nextVisitDate = this.form.field<Date | null>("nextVisitDate", null);
        this.nextVisitMode = this.form.field<string | null>("nextVisitMode", null);
        this.isInPerson = this.form.field<boolean>("isInPerson", false);
        this.isOnline = this.form.field<boolean>("isOnline", false);

        // Mutual exclusivity for visit mode
        reaction(() => this.isInPerson.value, (val) => {
            if (val) {
                runInAction(() => {
                    this.isOnline.set(false);
                    this.nextVisitMode.set("In-Person");
                });
            } else if (!this.isOnline.value) {
                runInAction(() => this.nextVisitMode.set(null));
            }
        });

        reaction(() => this.isOnline.value, (val) => {
            if (val) {
                runInAction(() => {
                    this.isInPerson.set(false);
                    this.nextVisitMode.set("Online");
                });
            } else if (!this.isInPerson.value) {
                runInAction(() => this.nextVisitMode.set(null));
            }
        });

        // Sync nextVisitMode back to boolean fields (for voice/mapping)
        reaction(() => this.nextVisitMode.value, (val) => {
            runInAction(() => {
                if (val === "In-Person") {
                    if (!this.isInPerson.value) this.isInPerson.set(true);
                    if (this.isOnline.value) this.isOnline.set(false);
                } else if (val === "Online") {
                    if (!this.isOnline.value) this.isOnline.set(true);
                    if (this.isInPerson.value) this.isInPerson.set(false);
                } else if (val === null || val === "") {
                    if (this.isInPerson.value) this.isInPerson.set(false);
                    if (this.isOnline.value) this.isOnline.set(false);
                }
            });
        });


        this.followUpUnit = this.form.field<string>("followUpUnit", "none");
        this.followUpValue = this.form.field<string>("followUpValue", "", {
            validator: GynacValidators.buildNumberOfDaysValidator({
                getType: () => this.followUpUnit.value,
                isRequired: () => this.followUpUnit.value === "days" || this.followUpUnit.value === "weeks"
            })
        });
        this.instructionsForNextVisit = this.form.field<string>("instructionsForNextVisit", "", { validator: GynacValidators.buildInstructionsValidator() });
    }

    private setupFollowUpDateCalculation() {
        // Reset fields when the follow-up unit changes - handled by setFollowUpUnit manually now


        // Calculate follow-up date for "days" or "weeks" options
        reaction(
            () => ({
                option: this.followUpUnit.value,
                num: this.followUpValue.value,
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
        const option = this.followUpUnit.value;
        const num = parseInt(this.followUpValue.value);
        const visitDate = this.getVisitDate();

        if (!visitDate) return;

        if (option === "days" && num > 0) {
            this.followUpDate.value = dayjs(visitDate).add(num, "day").toDate();
        } else if (option === "weeks" && num > 0) {
            this.followUpDate.value = dayjs(visitDate).add(num, "week").toDate();
        } else if (option === "none") {
            this.followUpDate.value = null;
            this.followUpValue.value = "";
            this.nextVisitMode.set(null);
        }

        if (option === "specificDate") {
            // Do nothing, user sets manually
        }
    }
}
