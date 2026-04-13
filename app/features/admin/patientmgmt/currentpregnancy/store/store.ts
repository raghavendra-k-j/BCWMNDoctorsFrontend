import { makeAutoObservable, computed, runInAction } from "mobx";
import type { TFunction } from "i18next";
import { FieldsController } from "@/ui/forms/fields-controller";
import { FieldState } from "@/ui/forms/field-state";
import { DataState } from "@/ui/utils/data-state";
import type { PregnancyDetailsDto } from "../service";
import {
    buildLmpDateValidator,
    buildEddDateValidator,
    buildScanEddDateValidator,
    buildPregnancyEndDateValidator,
    buildGestationalAgeValidator,
    buildPregnancyOutcomeValidator,
    checkScanEddVariance,
} from "@/domain/validation/currentpregrancy-validation";
import { formatGestationalAgeFromEDDLong, formatGestationalAgeLong } from "@/domain/current-pregnancy";
import { statusToOutcome, outcomeToStatus, parseDate } from "./utils";
import { setupReactions } from "./reactions";
import * as actions from "./actions";
import { validateForm } from "./validation";

export interface CurrentPregnancyStoreProps {
    t: TFunction;
}

export class CurrentPregnancyStore {
    t: TFunction;
    form = new FieldsController();

    lmpDate!: FieldState<Date | null>;
    eddDate!: FieldState<Date | null>;
    scanEddDate!: FieldState<Date | null>;
    pregnancyEndDate!: FieldState<Date | null>;
    pregnancyOutcome!: FieldState<string | null>;
    gestationalAge!: FieldState<string>;
    modeOfConception!: FieldState<string | null>;
    statusField!: FieldState<string | null>;
    gaRecordedAtDate: Date | null = null;

    patientId: string | null = null;
    patientPregId: number = 0;
    pregnancyData: PregnancyDetailsDto | null = null;
    regDate: Date | null = null;
    status: string | null = "Pregnant";

    loadState: DataState<void> = DataState.init();
    submitState: DataState<void> = DataState.init();
    mode: "create" | "view" | "edit" = "create";
    initialValues: any = null;

    constructor({ t }: CurrentPregnancyStoreProps) {
        this.t = t;
        makeAutoObservable(this, {
            t: false, form: false, lmpDate: true, eddDate: true, scanEddDate: true,
            pregnancyEndDate: true, pregnancyOutcome: true, gestationalAge: true,
            modeOfConception: true, patientId: true, patientPregId: true,
            pregnancyData: true, regDate: true, mode: true, statusField: true,
            status: true, gaRecordedAtDate: true,
            hasUnsavedChanges: computed, isReadOnly: computed, isEditing: computed,
            isCreating: computed, isLoading: computed, currentGestationalAge: computed,
        });
        this.initFields();
        setupReactions(this);
    }

    private initFields() {
        const initialRequired = this.status === "Pregnant";
        this.lmpDate = this.form.field<Date | null>("lmpDate", null, { 
            validator: buildLmpDateValidator(
                initialRequired, 
                this.regDate,
                this.pregnancyEndDate ? this.pregnancyEndDate.value : null,
                this.pregnancyOutcome ? this.pregnancyOutcome.value : null
            ) 
        });
        this.eddDate = this.form.field<Date | null>("eddDate", null, { validator: buildEddDateValidator(false, null) });
        this.scanEddDate = this.form.field<Date | null>("scanEddDate", null, { validator: buildScanEddDateValidator(initialRequired, null) });
        this.pregnancyEndDate = this.form.field<Date | null>("pregnancyEndDate", null, { validator: buildPregnancyEndDateValidator(false, null, null, null) });
        this.pregnancyEndDate.clearError();
        this.pregnancyOutcome = this.form.field<string | null>("pregnancyOutcome", null, { validator: buildPregnancyOutcomeValidator(false) });
        this.gestationalAge = this.form.field<string>("gestationalAge", "", { validator: buildGestationalAgeValidator(false, this.pregnancyOutcome?.value) });
        this.modeOfConception = this.form.field<string | null>("modeOfConception", null);
        this.statusField = this.form.field<string | null>("status", "Pregnant");
    }

    captureInitialValues() {
        this.initialValues = {
            lmpDate: this.lmpDate.value, eddDate: this.eddDate.value, scanEddDate: this.scanEddDate.value,
            pregnancyEndDate: this.pregnancyEndDate.value, pregnancyOutcome: this.pregnancyOutcome.value,
            gestationalAge: this.gestationalAge.value, modeOfConception: this.modeOfConception.value,
        };
    }

    get hasUnsavedChanges(): boolean {
        if (!this.initialValues || this.mode === "view") return false;
        return this.initialValues.lmpDate?.getTime() !== this.lmpDate.value?.getTime() ||
            this.initialValues.eddDate?.getTime() !== this.eddDate.value?.getTime() ||
            this.initialValues.scanEddDate?.getTime() !== this.scanEddDate.value?.getTime() ||
            this.initialValues.pregnancyEndDate?.getTime() !== this.pregnancyEndDate.value?.getTime() ||
            this.initialValues.pregnancyOutcome !== this.pregnancyOutcome.value ||
            this.initialValues.modeOfConception !== this.modeOfConception.value;
    }

    get isReadOnly(): boolean { return this.mode === "view"; }
    get isEditing(): boolean { return this.mode === "edit"; }
    get isCreating(): boolean { return this.mode === "create"; }
    get isLoading(): boolean { return this.submitState.isLoading; }
    get scanEddWarning(): string | null { return checkScanEddVariance(this.scanEddDate.value, this.eddDate.value); }
    get lmpOrScanEddRequired(): boolean { return this.status === "Pregnant" && !this.lmpDate.value && !this.scanEddDate.value; }

    get currentGestationalAge(): string | null {
        if (this.status !== "Pregnant") return null;
        const finalEdd = this.scanEddDate.value || this.eddDate.value;
        if (finalEdd) return formatGestationalAgeFromEDDLong(finalEdd.toISOString());
        if (this.lmpDate.value) return formatGestationalAgeLong(this.lmpDate.value.toISOString());
        return null;
    }

    get pregnancySummary() {
        if (!this.pregnancyData) return null;
        return { lmpDate: this.pregnancyData.lmpDate || null, eddDate: this.pregnancyData.eddDate || null, scanEDD: this.pregnancyData.scanEDD || null };
    }

    // Actions
    setStatus(next: string | null) {
        runInAction(() => {
            const isIntentionalChange = this.status !== null && this.status !== next;
            
            this.status = next;
            this.statusField.set(next);

            if (isIntentionalChange) {
                this.lmpDate.set(null);
                this.eddDate.set(null);
                this.scanEddDate.set(null);
                this.pregnancyEndDate.set(null as any);
                this.pregnancyOutcome.set(null);
                this.gestationalAge.set("");
                this.modeOfConception.set(null);
                [this.lmpDate, this.eddDate, this.scanEddDate, this.pregnancyEndDate, this.pregnancyOutcome, this.modeOfConception, this.gestationalAge].forEach(f => f.clearError());
            }

            if (next === "Pregnant") { 
                this.pregnancyOutcome.set(null); 
                this.pregnancyEndDate.set(null as any); 
            }
            else if (next) { 
                const mapped = statusToOutcome(next); 
                if (mapped) this.pregnancyOutcome.set(mapped); 
            }
        });
    }

    recalculateGestationalAge() {
        if (this.isReadOnly) return;
        const finalEDD = this.scanEddDate.value || this.eddDate.value;
        if (!finalEDD) { this.gestationalAge.set(""); return; }
        const isOutcome = this.status !== "Pregnant" && this.status !== null;
        if (isOutcome && !this.pregnancyEndDate.value) { this.gestationalAge.set(""); return; }
        this.gestationalAge.set(formatGestationalAgeFromEDDLong(finalEDD.toISOString(), (isOutcome && this.pregnancyEndDate.value) ? this.pregnancyEndDate.value : undefined));
    }

    enterEditMode() {
        runInAction(() => {
            this.mode = "edit";
            // Clear stale validation errors when entering edit mode
            this.pregnancyEndDate.clearError();
            this.pregnancyOutcome.clearError();
            // Rebuild validators to match current state
            const isOutcomeSelected = !!this.pregnancyOutcome.value;
            this.pregnancyEndDate.validator = buildPregnancyEndDateValidator(
                isOutcomeSelected,
                this.lmpDate.value,
                this.eddDate.value,
                this.pregnancyOutcome.value
            );
            this.pregnancyOutcome.validator = buildPregnancyOutcomeValidator(false);
            this.captureInitialValues();
        });
    }
    cancelEdit() {
        if (!this.pregnancyData) return;
        runInAction(() => {
            this.lmpDate.value = parseDate(this.pregnancyData!.lmpDate);
            this.eddDate.value = parseDate(this.pregnancyData!.eddDate);
            this.scanEddDate.value = parseDate(this.pregnancyData!.scanEDD);
            this.pregnancyEndDate.value = parseDate(this.pregnancyData!.endDate);
            const rawOutcome = this.pregnancyData!.outCome || null;
            this.pregnancyOutcome.value = rawOutcome;
            this.status = outcomeToStatus(rawOutcome);
            this.statusField.set(this.status);
            this.recalculateGestationalAge();
            this.modeOfConception.value = this.pregnancyData!.conceptionMode || null;
            [this.lmpDate, this.eddDate, this.scanEddDate, this.pregnancyEndDate, this.pregnancyOutcome, this.statusField, this.modeOfConception, this.gestationalAge].forEach(f => f.clearError());
            this.gaRecordedAtDate = this.pregnancyData!.updatedAt ? new Date(this.pregnancyData!.updatedAt) : null;
            this.mode = "view";
            this.captureInitialValues();
        });
    }

    validateForm(): boolean { return validateForm(this); }
    async loadPregnancyData(patientId: string) { await actions.loadPregnancyData(this, patientId); }
    async submit(): Promise<boolean> { return await actions.submit(this); }
    async createNewPregnancy(): Promise<boolean> { return await actions.createNewPregnancy(this); }
    async updateExistingPregnancy(): Promise<boolean> { return await actions.updateExistingPregnancy(this); }
}
