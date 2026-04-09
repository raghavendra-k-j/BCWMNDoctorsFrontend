import { FieldsController } from "@/ui/forms/fields-controller";
import { FieldState } from "@/ui/forms/field-state";
import { makeAutoObservable } from "mobx";
import type { SessionStore } from "@/features/session/store";
import { composeRules } from "@/core/validation/validator";
import dayjs from "dayjs";
import {
    buildVisitNumberValidator,
    buildVisitTypeValidator,
    buildVisitCategoryValidator,
    buildRisksconsultValidator,
    buildChiefComplaintsValidator,
    buildSymptomsValidator,
    buildDiagnosisValidator,
    buildPlanOfManagementValidator,
    buildPrescriptionsValidator,
    buildDoctorNotesValidator,
} from "@/domain/validation/consultform-validation";
import type { ConsultationRecord } from "../model";

export class VisitFormStore {
    visitNumber!: FieldState<string>;
    visitDate!: FieldState<Date | null>;
    visitTime!: FieldState<string>;
    visitType!: FieldState<string>;
    visitCategory!: FieldState<string>; // ANC / PNC / Others
    status!: FieldState<string>;
    seenBy!: FieldState<string>;
    chiefComplaints!: FieldState<string>;
    symptoms!: FieldState<string>;
    diagnosis!: FieldState<string>;
    risks!: FieldState<string>;
    planOfManagement!: FieldState<string>;
    doctorNotes!: FieldState<string>;
    visibleToPatient!: FieldState<boolean>;
    prescriptions!: FieldState<string>; 
    consultationMode!: FieldState<string | null>;
    branch!: FieldState<number | null>;
    branchName!: FieldState<string>;

    constructor(private form: FieldsController, private sessionStore: SessionStore) {
        makeAutoObservable(this);
        this.initFields();
    }

    private initFields() {
        this.visitNumber = this.form.field<string>("visitNumber", "", {
            validator: buildVisitNumberValidator({ label: "Visit Number" })
        });

        // Initialize with current date and time
        const now = new Date();
        const currentTime = dayjs(now).format("hh:mm A"); // HH:MM AM/PM format

        this.visitDate = this.form.field<Date | null>("visitDate", now, {
            // Optional field, no validator needed
        });

        this.visitTime = this.form.field<string>("visitTime", currentTime, {
            // Optional field, no validator needed
        });

        this.visitType = this.form.field<string>("visitType", "", {
            validator: buildVisitTypeValidator({ label: "Visit Category" })
        });

        this.visitCategory = this.form.field<string>("visitCategory", "", {
            validator: buildVisitCategoryValidator({ label: "Visit Type" })
        });

        this.status = this.form.field<string>("status", "", {
            // Optional field, no validator needed
        });

        // Initialize seenBy with current logged-in user's name and salutation
        //27-03-2026 current-user doctor saluation is added
        const currentUserName = this.sessionStore.isAdminLoggedIn ? this.sessionStore.adminUser.fullNameWithSalutation : "";
        this.seenBy = this.form.field<string>("seenBy", currentUserName, {
            // validator: buildSeenByValidator({ label: "Seen By (Doctor)" })
        });

        this.chiefComplaints = this.form.field<string>("chiefComplaints", "", {
            validator: buildChiefComplaintsValidator({ label: "Chief Complaints" })
        });

        this.symptoms = this.form.field<string>("symptoms", "", {
            validator: buildSymptomsValidator({ label: "Symptoms" })
        });

        this.diagnosis = this.form.field<string>("diagnosis", "", {
            validator: buildDiagnosisValidator({ label: "Diagnosis" })
        });

        this.risks = this.form.field<string>("risks", "", {
            validator: buildRisksconsultValidator({ label: "Risks" })
        });

        this.planOfManagement = this.form.field<string>("planOfManagement", "", {
            validator: buildPlanOfManagementValidator({ label: "Plan of Management" })
        });

        // Keeping prescriptions text field just in case, though the main UI uses the list now. 
        // It was present in the original store.ts initFields (line 251).
        this.prescriptions = this.form.field<string>("prescriptions", "", {
            validator: buildPrescriptionsValidator({ label: "Prescriptions" })
        });

        this.doctorNotes = this.form.field<string>("doctorNotes", "", {
            validator: buildDoctorNotesValidator({ label: "Doctor Notes" })
        });

        this.visibleToPatient = this.form.field<boolean>("visibleToPatient", false, {
            validator: composeRules<boolean>([])
        });

        this.consultationMode = this.form.field<string | null>("consultationMode", "Online");
        this.branch = this.form.field<number | null>("branch", null);
        this.branchName = this.form.field<string>("branchName", "");
    }

    /**
     * Get the seenBy userId for payload (as number)
     * Matches the pattern used in gynac-payload-builder.ts
     */
    get seenByUserId(): number | null {
        return this.sessionStore.adminUser?.userId
            ? parseInt(this.sessionStore.adminUser.userId)
            : null;
    }

    populate(consultation: ConsultationRecord) {
        this.visitNumber.set(consultation.visitId?.toString() || "");

        // Populate Date and Time from consultation record
        if (consultation.visitDate) {
            // Use dayjs to avoid timezone shifts with date-only strings
            const date = dayjs(consultation.visitDate).toDate();
            this.visitDate.set(date);
        }

        if (consultation.visitTime) {
            // Convert backend 24h format (HH:mm) to UI 12h format (hh:mm A)
            const time24 = consultation.visitTime;
            const formattedTime = dayjs(`2000-01-01 ${time24}`).format("hh:mm A");
            this.visitTime.set(formattedTime);
        } else if (consultation.visitDate) {
            this.visitTime.set(dayjs(dayjs(consultation.visitDate)).format("hh:mm A"));
        }

        this.visitType.set(consultation.visitCategory || "");
        this.visitCategory.set(consultation.visitType || "");
        this.status.set(consultation.status || "");
        this.seenBy.set(consultation.doctorName || "");
        this.chiefComplaints.set(consultation.complaints || "");
        this.symptoms.set(consultation.symptoms || "");
        this.diagnosis.set(consultation.diagnosis || "");
        this.risks.set(consultation.risks || "");
        this.planOfManagement.set(consultation.planOfManagement || "");
        this.doctorNotes.set(consultation.doctorPrivateNotes || "");
        this.consultationMode.set(consultation.consultationMode || "Online");
        this.branch.set(consultation.branchId || null);
        // branchName is set from populateForm in parent store using branchOptions lookup
    }

    reset() {
        this.visitNumber.set("");

        // Reset to current time
        const now = new Date();
        this.visitDate.set(now);
        this.visitTime.set(dayjs(now).format("hh:mm A"));

        this.visitType.set("");
        this.visitCategory.set("");
        this.status.set("");
        //27-03-2026 current-user doctor saluation is added
        this.seenBy.set(this.sessionStore.isAdminLoggedIn ? this.sessionStore.adminUser.fullNameWithSalutation : "");
        this.chiefComplaints.set("");
        this.symptoms.set("");
        this.diagnosis.set("");
        this.risks.set("");
        this.planOfManagement.set("");
        this.prescriptions.set("");
        this.doctorNotes.set("");
        this.visibleToPatient.set(false);
        this.consultationMode.set("Online");
        // branch reset in top-level store

        // Clear errors after resetting values so they don't show by default
        this.visitType.clearError();
        this.visitCategory.clearError();
    }
}
