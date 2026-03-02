import { FieldsController } from "@/ui/forms/fields-controller";
import { makeAutoObservable, observable, runInAction, computed } from "mobx";
import { errorToast, infoToast, successToast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { logger } from "@/core/utils/logger";
import { toAppError } from "@/core/error/app-error-factory";
import {
    buildMedicineNameValidator,
    buildDoseValidator,
    buildMedIntakeTimingValidator,
    buildFrequencyValidator,
    buildDurationValidator,
    buildDurationValueValidator,
    buildRouteValidator,
    buildInstructionsValidator
} from "@/domain/validation/presciption-validation";
import type { PrescriptionData, PrescriptionRow } from "./types";

export class PrescriptionStore {
    prescriptionForm = new FieldsController();
    prescriptionsList: PrescriptionRow[] = [];
    prescriptionModalFields: Partial<PrescriptionRow> = {};
    prescriptionModalSaveState: DataState<void> = DataState.init();

    // Drawer state
    drawerOpen = false;
    editingIndex: number | null = null;

    private visitType: string;

    constructor(visitType: string = "Gynae") {
        this.visitType = visitType;
        makeAutoObservable(this, {
            prescriptionModalSaveState: observable.ref,
            hasPrescriptionErrors: computed
        });
        this.initializePrescriptionModalFields();
    }

    get hasPrescriptionErrors() {
        return this.prescriptionsList.some(p => {
            const dvValid = p.durationValue.validate();
            const duValid = p.durationUnit.validate();
            const dValid = p.duration.validate();
            return !dvValid || !duValid || !dValid;
        });
    }

    getPrescriptionErrorMessages(): string[] {
        const messages: string[] = [];
        this.prescriptionsList.forEach((p) => {
            p.durationValue.validate();
            p.durationUnit.validate();
            p.duration.validate();

            const errs = [
                p.durationValue.error,
                p.durationUnit.error,
                p.duration.error
            ].filter((x): x is string => !!x);

            if (errs.length > 0) {
                messages.push(`${p.medicineName.value}: ${errs.join(", ")}`);
            }
        });
        return messages;
    }

    private normalizeDurationUnit(unit: string): string {
        const u = unit.toLowerCase().trim();
        if (u.includes("day")) return "days";
        if (u.includes("week")) return "weeks";
        if (u.includes("month")) return "months";
        if (u.includes("year")) return "years";
        return "days";
    }

    initializePrescriptionModalFields() {
        this.prescriptionModalFields = {
            medicineName: this.prescriptionForm.field<string>("medicineName", "", {
                validator: buildMedicineNameValidator()
            }),
            dose: this.prescriptionForm.field<string>("dose", "", {
                validator: buildDoseValidator()
            }),
            medIntakeTiming: this.prescriptionForm.field<string>("medIntakeTiming", "", {
                validator: buildMedIntakeTimingValidator()
            }),
            frequency: this.prescriptionForm.field<string>("frequency", "", {
                validator: buildFrequencyValidator()
            }),
            duration: this.prescriptionForm.field<string>("duration", "", {
                validator: buildDurationValidator()
            }),
            durationValue: this.prescriptionForm.field<string>("durationValue", "", {
                validator: (val) => buildDurationValueValidator(this.prescriptionModalFields.durationUnit?.value)(val)
            }),
            durationUnit: this.prescriptionForm.field<string>("durationUnit", "days"),
            route: this.prescriptionForm.field<string>("route", "", {
                validator: buildRouteValidator()
            }),
            instructions: this.prescriptionForm.field<string>("instructions", "", {
                validator: buildInstructionsValidator()
            })
        };

        this.prescriptionForm.captureInitialState();
    }

    populatePrescriptionModalFields(row: PrescriptionRow) {
        if (this.prescriptionModalFields.medicineName) {
            this.prescriptionModalFields.medicineName.set(row.medicineName.value);
        }
        if (this.prescriptionModalFields.dose) {
            this.prescriptionModalFields.dose.set(row.dose.value);
        }
        if (this.prescriptionModalFields.medIntakeTiming) {
            this.prescriptionModalFields.medIntakeTiming.set(row.medIntakeTiming.value);
        }
        if (this.prescriptionModalFields.frequency) {
            this.prescriptionModalFields.frequency.set(row.frequency.value);
        }

        if (this.prescriptionModalFields.duration) {
            const durationStr = row.duration.value;
            this.prescriptionModalFields.duration.set(durationStr);

            const match = durationStr.match(/^(\d+)\s*(.*)$/);
            if (match && this.prescriptionModalFields.durationValue && this.prescriptionModalFields.durationUnit) {
                this.prescriptionModalFields.durationValue.set(match[1]);
                this.prescriptionModalFields.durationUnit.set(this.normalizeDurationUnit(match[2]));
            } else if (this.prescriptionModalFields.durationValue && this.prescriptionModalFields.durationUnit) {
                this.prescriptionModalFields.durationValue.set("");
                this.prescriptionModalFields.durationUnit.set("days");
            }
        }

        if (this.prescriptionModalFields.route) {
            this.prescriptionModalFields.route.set(row.route.value);
        }
        if (this.prescriptionModalFields.instructions) {
            this.prescriptionModalFields.instructions.set(row.instructions.value);
        }

        this.prescriptionForm.captureInitialState();
    }

    resetPrescriptionModalFields() {
        Object.values(this.prescriptionModalFields).forEach(field => {
            if (field && typeof field === 'object' && 'set' in field && typeof (field as any).set === 'function') {
                const f = field as any;
                f.set(f.name === "durationUnit" ? "days" : "");
            }
        });
        this.prescriptionForm.captureInitialState();
    }

    // Drawer actions
    openAddDrawer() {
        this.resetPrescriptionModalFields();
        this.editingIndex = null;
        this.drawerOpen = true;
    }

    openEditDrawer(index: number) {
        if (index >= 0 && index < this.prescriptionsList.length) {
            this.populatePrescriptionModalFields(this.prescriptionsList[index]);
            this.editingIndex = index;
            this.drawerOpen = true;
        }
    }

    closeDrawer() {
        this.drawerOpen = false;
        this.editingIndex = null;
        this.resetPrescriptionModalFields();
    }

    get hasUnsavedPrescriptionModalChanges(): boolean {
        return this.prescriptionForm.hasChanges;
    }

    validatePrescriptionModalForm(editingIndex: number | null = null): boolean {
        const isFormValid = this.prescriptionForm.validateForm();
        if (!isFormValid) {
            logger.error("Validation failed");
            const errors = this.prescriptionForm.getErrors();
            const errorMessages = Object.entries(errors)
                .map(([field, error]) => `${field}: ${error}`)
                .join("\n");
            errorToast(`Please fix the following errors:\n${errorMessages}`);
            return false;
        }

        const currentName = this.prescriptionModalFields.medicineName?.value.trim().toLowerCase();
        if (currentName) {
            const isDuplicate = this.prescriptionsList.some((p, index) =>
                index !== editingIndex && p.medicineName.value.trim().toLowerCase() === currentName
            );

            if (isDuplicate) {
                errorToast(`"${this.prescriptionModalFields.medicineName?.value}" is already added to the prescription`);
                return false;
            }
        }

        return true;
    }

    async savePrescriptionModalData(editingIndex: number | null = null, silent = false): Promise<boolean> {
        if (!this.validatePrescriptionModalForm(editingIndex)) {
            return false;
        }

        runInAction(() => {
            this.prescriptionModalSaveState = DataState.loading();
        });

        let existingPrescriptionId: number | null = null;
        if (editingIndex !== null && editingIndex >= 0) {
            existingPrescriptionId = this.prescriptionsList[editingIndex].id;
        }

        try {
            const combinedDuration = (this.prescriptionModalFields.durationValue?.value && this.prescriptionModalFields.durationUnit?.value)
                ? `${this.prescriptionModalFields.durationValue.value} ${this.prescriptionModalFields.durationUnit.value}`
                : this.prescriptionModalFields.duration?.value || "";

            const timestamp = Date.now();
            const prescriptionRow: PrescriptionRow = {
                id: existingPrescriptionId !== null ? existingPrescriptionId : null,
                medicineName: this.prescriptionForm.field<string>("medicineName_saved_" + timestamp, this.prescriptionModalFields.medicineName?.value || ""),
                dose: this.prescriptionForm.field<string>("dose_saved_" + timestamp, this.prescriptionModalFields.dose?.value || ""),
                medIntakeTiming: this.prescriptionForm.field<string>("medIntakeTiming_saved_" + timestamp, this.prescriptionModalFields.medIntakeTiming?.value || ""),
                frequency: this.prescriptionForm.field<string>("frequency_saved_" + timestamp, this.prescriptionModalFields.frequency?.value || ""),
                duration: this.prescriptionForm.field<string>("duration_saved_" + timestamp, combinedDuration),
                durationValue: this.prescriptionForm.field<string>("durationValue_saved_" + timestamp, this.prescriptionModalFields.durationValue?.value || ""),
                durationUnit: this.prescriptionForm.field<string>("durationUnit_saved_" + timestamp, this.prescriptionModalFields.durationUnit?.value || "days"),
                route: this.prescriptionForm.field<string>("route_saved_" + timestamp, this.prescriptionModalFields.route?.value || ""),
                instructions: this.prescriptionForm.field<string>("instructions_saved_" + timestamp, this.prescriptionModalFields.instructions?.value || "")
            };

            runInAction(() => {
                if (editingIndex !== null && editingIndex >= 0) {
                    this.prescriptionsList[editingIndex] = prescriptionRow;
                    if (!silent) infoToast("Prescription updated successfully");
                } else {
                    this.prescriptionsList.push(prescriptionRow);
                    if (!silent) infoToast("Prescription added successfully");
                }
                this.prescriptionModalSaveState = DataState.data(undefined);
            });

            this.resetPrescriptionModalFields();
            return true;
        } catch (error) {
            const appError = toAppError(error);
            runInAction(() => {
                this.prescriptionModalSaveState = DataState.error(appError);
            });
            logger.error("Failed to save prescription", appError);
            errorToast("Failed to save prescription. Please try again.");
            return false;
        }
    }

    removePrescription(index: number) {
        if (index >= 0 && index < this.prescriptionsList.length) {
            this.prescriptionsList.splice(index, 1);
            infoToast("Prescription removed successfully");
        }
    }

    async saveAllPrescriptions(): Promise<void> {
        let successCount = 0;
        let failCount = 0;

        for (const [index] of this.prescriptionsList.entries()) {
            const ok = await this.savePrescriptionModalData(index, true);
            if (ok) successCount++;
            else failCount++;
        }

        if (failCount === 0) {
            successToast(`${successCount} prescription(s) saved successfully`);
        } else {
            errorToast(`${successCount} saved, ${failCount} failed.`);
        }
    }

    loadPrescriptions(prescriptions: PrescriptionData[]) {
        this.prescriptionsList = [];
        if (prescriptions && Array.isArray(prescriptions) && prescriptions.length > 0) {
            prescriptions.forEach((prescription, index) => {
                const durationStr = prescription.duration || "";
                const match = durationStr.match(/^(\d+)\s*(.*)$/);
                const durationValue = match ? match[1] : "";
                const durationUnit = this.normalizeDurationUnit(match ? match[2] : "days");
                const timestamp = Date.now();

                const prescriptionRow: PrescriptionRow = {
                    id: prescription.presscriptionId ?? prescription.id ?? null,
                    medicineName: this.prescriptionForm.field<string>("medicineName_loaded_" + index + "_" + timestamp, prescription.medName || ""),
                    dose: this.prescriptionForm.field<string>("dose_loaded_" + index + "_" + timestamp, prescription.dose || ""),
                    medIntakeTiming: this.prescriptionForm.field<string>("medIntakeTiming_loaded_" + index + "_" + timestamp, prescription.medIntakeTiming || ""),
                    frequency: this.prescriptionForm.field<string>("frequency_loaded_" + index + "_" + timestamp, prescription.frequency || ""),
                    duration: this.prescriptionForm.field<string>("duration_loaded_" + index + "_" + timestamp, durationStr),
                    durationValue: this.prescriptionForm.field<string>("durationValue_loaded_" + index + "_" + timestamp, durationValue),
                    durationUnit: this.prescriptionForm.field<string>("durationUnit_loaded_" + index + "_" + timestamp, durationUnit),
                    route: this.prescriptionForm.field<string>("route_loaded_" + index + "_" + timestamp, ""),
                    instructions: this.prescriptionForm.field<string>("instructions_loaded_" + index + "_" + timestamp, prescription.instructions || ""),
                    isCurrentMedication: prescription.isCurrentMedication
                };
                this.prescriptionsList.push(prescriptionRow);
            });
        }
    }

    /**
     * Converts the internal prescriptionsList into an array of PrescriptionData
     * suitable for API consumption, filtering out empty entries.
     */
    getPrescriptionsForAPI(patientId?: string, visitId?: number | null): PrescriptionData[] {
        return this.prescriptionsList
            .filter(p =>
                p.medicineName.value.trim() !== "" &&
                String(p.isCurrentMedication).toLowerCase() !== 'true'
            )
            .map(p => ({
                id: p.id ?? null,
                presscriptionId: p.id ?? null,
                patientId: patientId,
                visitId: visitId ?? null,
                visitType: this.visitType,
                medName: p.medicineName.value.trim(),
                dose: p.dose.value.trim(),
                medIntakeTiming: p.medIntakeTiming.value.trim(),
                frequency: p.frequency.value.trim(),
                duration: p.duration.value.trim(),
                instructions: p.instructions.value.trim(),
                isCurrentMedication: false
            }));
    }

    clearPrescriptions() {
        this.prescriptionsList = [];
        this.resetPrescriptionModalFields();
    }
}
