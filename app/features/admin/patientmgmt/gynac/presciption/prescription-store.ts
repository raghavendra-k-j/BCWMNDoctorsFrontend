// prescription-store.ts
import { FieldsController } from "@/ui/forms/fields-controller";
import type { FieldState } from "@/ui/forms/field-state";
import { makeAutoObservable, observable } from "mobx";
import { errorToast, infoToast, successToast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { runInAction } from "mobx";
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


// ============ INTERFACES ============
export interface PrescriptionRow {
  id: number | null;
  medicineName: FieldState<string>;
  medIntakeTiming: FieldState<string>;
  dose: FieldState<string>;
  frequency: FieldState<string>;
  duration: FieldState<string>;
  durationValue: FieldState<string>;
  durationUnit: FieldState<string>;
  route: FieldState<string>;
  instructions: FieldState<string>;
  isCurrentMedication?: boolean;
}

export interface PrescriptionData {
  id?: number | null;
  patientId?: string;
  visitId?: number | null;
  medName: string;
  dose: string;
  medIntakeTiming: string;
  frequency: string;
  duration: string;
  instructions: string;
  isCurrentMedication?: boolean;
}

// ============ STORE CLASS ============
export class PrescriptionStore {
  form = new FieldsController();
  prescriptionForm = new FieldsController();

  // Prescription Management
  prescriptionsList: PrescriptionRow[] = [];
  prescriptionModalFields: Partial<PrescriptionRow> = {};
  prescriptionModalSaveState: DataState<void> = DataState.init();

  constructor() {
    makeAutoObservable(this, {
      prescriptionModalSaveState: observable.ref
    });
    this.initializePrescriptionModalFields();
  }

  // ============ INITIALIZATION ============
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
        this.prescriptionModalFields.durationUnit.set(match[2].trim() || "days");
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
    if (this.prescriptionModalFields.medicineName) {
      this.prescriptionModalFields.medicineName.set("");
    }
    if (this.prescriptionModalFields.dose) {
      this.prescriptionModalFields.dose.set("");
    }
    if (this.prescriptionModalFields.medIntakeTiming) {
      this.prescriptionModalFields.medIntakeTiming.set("");
    }
    if (this.prescriptionModalFields.frequency) {
      this.prescriptionModalFields.frequency.set("");
    }
    if (this.prescriptionModalFields.duration) {
      this.prescriptionModalFields.duration.set("");
    }
    if (this.prescriptionModalFields.durationValue) {
      this.prescriptionModalFields.durationValue.set("");
    }
    if (this.prescriptionModalFields.durationUnit) {
      this.prescriptionModalFields.durationUnit.set("days");
    }
    if (this.prescriptionModalFields.route) {
      this.prescriptionModalFields.route.set("");
    }
    if (this.prescriptionModalFields.instructions) {
      this.prescriptionModalFields.instructions.set("");
    }

    this.prescriptionForm.captureInitialState();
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

  // ✅ CHANGE 1: added `silent = false` parameter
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

      const prescriptionRow: PrescriptionRow = {
        id: existingPrescriptionId !== null ? existingPrescriptionId : null,
        medicineName: this.prescriptionForm.field<string>(
          "medicineName_saved_" + Date.now(),
          this.prescriptionModalFields.medicineName?.value || ""
        ),
        dose: this.prescriptionForm.field<string>(
          "dose_saved_" + Date.now(),
          this.prescriptionModalFields.dose?.value || ""
        ),
        medIntakeTiming: this.prescriptionForm.field<string>(
          "medIntakeTiming_saved_" + Date.now(),
          this.prescriptionModalFields.medIntakeTiming?.value || ""
        ),
        frequency: this.prescriptionForm.field<string>(
          "frequency_saved_" + Date.now(),
          this.prescriptionModalFields.frequency?.value || ""
        ),
        duration: this.prescriptionForm.field<string>(
          "duration_saved_" + Date.now(),
          combinedDuration
        ),
        durationValue: this.prescriptionForm.field<string>(
          "durationValue_saved_" + Date.now(),
          this.prescriptionModalFields.durationValue?.value || ""
        ),
        durationUnit: this.prescriptionForm.field<string>(
          "durationUnit_saved_" + Date.now(),
          this.prescriptionModalFields.durationUnit?.value || "days"
        ),
        route: this.prescriptionForm.field<string>(
          "route_saved_" + Date.now(),
          this.prescriptionModalFields.route?.value || ""
        ),
        instructions: this.prescriptionForm.field<string>(
          "instructions_saved_" + Date.now(),
          this.prescriptionModalFields.instructions?.value || ""
        )
      };

      runInAction(() => {
        if (editingIndex !== null && editingIndex >= 0) {
          this.prescriptionsList[editingIndex] = prescriptionRow;
          // ✅ CHANGE 2: wrapped with silent check
          if (!silent) infoToast("Prescription updated successfully");
        } else {
          this.prescriptionsList.push(prescriptionRow);
          // ✅ CHANGE 3: wrapped with silent check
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

  // ✅ CHANGE 4: new saveAllPrescriptions method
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
        const durationUnit = (match && match[2].trim()) ? match[2].trim() : "days";

        const prescriptionRow: PrescriptionRow = {
          id: prescription.id ?? null,
          medicineName: this.prescriptionForm.field<string>(
            "medicineName_loaded_" + index + "_" + Date.now(),
            prescription.medName || ""
          ),
          dose: this.prescriptionForm.field<string>(
            "dose_loaded_" + index + "_" + Date.now(),
            prescription.dose || ""
          ),
          medIntakeTiming: this.prescriptionForm.field<string>(
            "medIntakeTiming_loaded_" + index + "_" + Date.now(),
            prescription.medIntakeTiming || ""
          ),
          frequency: this.prescriptionForm.field<string>(
            "frequency_loaded_" + index + "_" + Date.now(),
            prescription.frequency || ""
          ),
          duration: this.prescriptionForm.field<string>(
            "duration_loaded_" + index + "_" + Date.now(),
            durationStr
          ),
          durationValue: this.prescriptionForm.field<string>(
            "durationValue_loaded_" + index + "_" + Date.now(),
            durationValue
          ),
          durationUnit: this.prescriptionForm.field<string>(
            "durationUnit_loaded_" + index + "_" + Date.now(),
            durationUnit
          ),
          route: this.prescriptionForm.field<string>(
            "route_loaded_" + index + "_" + Date.now(),
            ""
          ),
          instructions: this.prescriptionForm.field<string>(
            "instructions_loaded_" + index + "_" + Date.now(),
            prescription.instructions || ""
          ),
          isCurrentMedication: prescription.isCurrentMedication
        };
        this.prescriptionsList.push(prescriptionRow);
      });
    }
  }

  getPrescriptionsForAPI(patientId?: string, visitId?: number | null): PrescriptionData[] {
    return this.prescriptionsList
      .filter(p => p.medicineName.value.trim() !== "")
      .map(p => ({
        id: p.id || null,
        patientId: patientId,
        visitId: visitId ?? null,
        visitType: "Gynae",
        medName: p.medicineName.value.trim(),
        dose: p.dose.value.trim(),
        medIntakeTiming: p.medIntakeTiming.value.trim(),
        frequency: p.frequency.value.trim(),
        duration: p.duration.value.trim(),
        instructions: p.instructions.value.trim(),
        isCurrentMedication: p.isCurrentMedication
      }));
  }

  clearPrescriptions() {
    this.prescriptionsList = [];
    this.resetPrescriptionModalFields();
  }
}