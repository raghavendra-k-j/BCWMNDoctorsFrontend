import { FieldsController } from "@/ui/forms/fields-controller";
import { FieldState } from "@/ui/forms/field-state";
import { makeAutoObservable } from "mobx";
import {
    buildLabTestsValidator,
    buildScansImagingValidator,
} from "@/domain/validation/consultform-validation";
import type { ConsultationRecord } from "../model";

export class LabsScansStore {
    labTests!: FieldState<string>;
    scansImaging!: FieldState<string>;
    investigationId: number | null = null;

    constructor(private form: FieldsController) {
        makeAutoObservable(this);
        this.initFields();
    }

    private initFields() {
        this.labTests = this.form.field<string>("labTests", "", {
            validator: buildLabTestsValidator({ label: "Lab Tests" })
        });

        this.scansImaging = this.form.field<string>("scansImaging", "", {
            validator: buildScansImagingValidator({ label: "Scans/Imaging" })
        });
    }

    populate(consultation: ConsultationRecord) {
        if (consultation.investigations && Array.isArray(consultation.investigations) && consultation.investigations.length > 0) {
            const tests = consultation.investigations.map(inv => inv.test).filter(Boolean).join(', ');
            const scans = consultation.investigations.map(inv => inv.scans).filter(Boolean).join(', ');
            this.labTests.set(tests || "");
            this.scansImaging.set(scans || "");
            this.investigationId = consultation.investigations[0]?.id || null;
        } else {
            this.labTests.set("");
            this.scansImaging.set("");
            this.investigationId = null;
        }
    }

    reset() {
        this.labTests.set("");
        this.scansImaging.set("");
        this.investigationId = null;
    }
}
