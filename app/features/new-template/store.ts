import { AppError } from "@/core/error/app-error";
import { EmailTemplateStatus } from "@/domain/common/models/email-template-status";
import { EmailTemplateUseCase } from "@/domain/common/models/email-template-use-case";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { toast } from "sonner";
import { makeObservable, observable, reaction, computed } from "mobx";
import type { NavigateFunction } from "react-router";

interface AdminInsertEmailTemplateStoreProps {
    navigate: NavigateFunction;
}

export class AdminInsertEmailTemplateStore {
    navigate: NavigateFunction;

    // Form fields
    useCase = new InputValue<EmailTemplateUseCase | null>(null);
    status = new InputValue<EmailTemplateStatus | null>(EmailTemplateStatus.ACTIVE);
    subject = new InputValue<string>("");
    body = new InputValue<string>("");

    // State
    initLoadState: DataState<undefined> = DataState.data(undefined);
    submitState: DataState<number> = DataState.init();
    isPreviewOpen = false;

    constructor({ navigate }: AdminInsertEmailTemplateStoreProps) {
        this.navigate = navigate;

        // Validators
        this.useCase.validator = (value) => (!value ? "Use case is required" : null);
        this.status.validator = (value) => (!value ? "Status is required" : null);
        this.subject.validator = (value) => {
            if (!value || value.trim() === "") return "Subject is required";
            if (value.length < 3) return "Subject must be at least 3 characters";
            if (value.length > 200) return "Subject must not exceed 200 characters";
            return null;
        };
        this.body.validator = (value) => {
            if (!value || value.trim() === "") return "Body is required";
            if (value.length < 10) return "Body must be at least 10 characters";
            return null;
        };

        // When useCase.value changes, auto-fill subject/body with template
        reaction(
            () => this.useCase.value,
            (u) => {
                if (!u) return;
                const tpl = AdminInsertEmailTemplateStore.templates[u.value];
                if (tpl) {
                    this.subject.set(tpl.subject);
                    this.body.set(tpl.body);
                }
            }
        );

        makeObservable(this, {
            initLoadState: observable.ref,
            submitState: observable.ref,
            isPreviewOpen: observable,
            availableVariables: computed,
        });
    }

    validateForm(): boolean {
        const fields = [this.useCase, this.status, this.subject, this.body];
        return validateInputValues(fields);
    }

    async submitForm() {
        if (!this.validateForm()) return;

        this.submitState = DataState.loading();

        try {
            // Mock API call
            await new Promise((res) => setTimeout(res, 800));
            const templateId = Math.floor(Math.random() * 1000); // mock ID
            this.submitState = DataState.data(templateId);

            toast.success("Email template created successfully!");
            this.navigate("/admin/email-templates");
        } catch (error) {
            const appError = AppError.fromAny(error);
            this.submitState = DataState.error(appError);
            toast.error(appError.message);
        }
    }

    async loadTemplateData() {
        this.initLoadState = DataState.data(undefined);
    }

    // Preview template methods
    openPreview() {
        this.isPreviewOpen = true;
    }

    closePreview() {
        this.isPreviewOpen = false;
    }

    previewTemplate() {
        if (!this.validateForm()) {
            toast.error("Please fill all required fields before previewing.");
            return;
        }

        this.openPreview();
    }

    /**
     * Extract available template variables from subject and body.
     * Example: returns ["patient_name", "facility_name"] for text containing {{patient_name}} and {{facility_name}}.
     */
    get availableVariables(): string[] {
        const subjectText = this.subject?.value ?? "";
        const bodyText = this.body?.value ?? "";
        const vars = new Set<string>([
            ...AdminInsertEmailTemplateStore.extractVariablesFromText(subjectText),
            ...AdminInsertEmailTemplateStore.extractVariablesFromText(bodyText),
        ]);
        return Array.from(vars).sort();
    }

    static extractVariablesFromText(text: string): string[] {
        if (!text) return [];
        const re = /\{\{\s*([^}]+?)\s*\}\}/g;
        const results: string[] = [];
        let m: RegExpExecArray | null;
        while ((m = re.exec(text)) !== null) {
            // m[1] contains the inner content, trim and remove any surrounding braces/spaces
            const v = m[1].trim();
            if (v) results.push(v);
        }
        // dedupe while preserving order
        return Array.from(new Set(results));
    }

    // Default templates
    static templates: Record<string, { subject: string; body: string }> = {
        registration_confirmation_patient: {
            subject: "Registration Successful at {{facility_name}}",
            body: `Dear {{patient_name}},<br><br>
Thank you for registering at {{facility_name}}. Your patient ID is {{patient_id}}. You can now access our services at your convenience.<br><br>
For scheduling, rescheduling, or cancellations, please contact us at {{hospital_contact_number}}.<br><br>
Best regards,<br>{{facility_name}} Team`
        },
        first_time_otp_auth_patient: {
            subject: "Your One-Time Password (OTP) for {{facility_name}}",
            body: `Dear {{patient_name}},<br><br>
Use the following OTP to complete your first-time login: {{otp}} (valid for {{otp_validity}} minutes).<br><br>
If you face any issues, contact {{hospital_contact_number}}.<br><br>
Best regards,<br>{{facility_name}} Support`
        },
        login_verification_patient: {
            subject: "Secure Login Verification - {{facility_name}}",
            body: `Dear {{patient_name}},<br><br>
Use OTP {{otp}} to complete your login (expires in {{otp_validity}} minutes).<br><br>
For assistance, please call {{hospital_contact_number}}.<br><br>
Best regards,<br>{{facility_name}} Team`
        },
        appointment_booking_confirmation_patient: {
            subject: "Appointment Confirmation - {{facility_name}}",
            body: `Dear {{patient_name}},<br><br>
Your appointment with Dr. {{doctor_name}} is confirmed for {{date}} at {{time}}. Please arrive 10 minutes early.<br><br>
For scheduling changes or cancellations, contact {{hospital_contact_number}}.<br><br>
Best regards,<br>{{facility_name}} Team`
        },
        appointment_reminder_patient: {
            subject: "Appointment Reminder - {{facility_name}}",
            body: `Dear {{patient_name}},<br><br>
This is a reminder for your upcoming appointment with Dr. {{doctor_name}} on {{date}} at {{time}}.<br><br>
For any scheduling changes, please contact {{hospital_contact_number}}.<br><br>
Best regards,<br>{{facility_name}} Team`
        },
        appointment_reminder_doctor: {
            subject: "Upcoming Appointment Reminder - {{patient_name}}",
            body: `Dear Dr. {{doctor_name}},<br><br>
This is a reminder for your upcoming appointment with {{patient_name}} on {{date}} at {{time}}.<br><br>
For rescheduling assistance, please contact {{hospital_contact_number}}.<br><br>
Best regards,<br>{{facility_name}} Team`
        },
        missed_appointment_alert_patient: {
            subject: "Missed Appointment - {{facility_name}}",
            body: `Dear {{patient_name}},<br><br>
We noticed you missed your appointment with Dr. {{doctor_name}} on {{date}}.<br><br>
To reschedule call us at {{hospital_contact_number}}.<br><br>
Best regards,<br>{{facility_name}} Team`
        },
        follow_up_due_reminder: {
            subject: "Follow-up Visit Reminder - {{facility_name}}",
            body: `Dear {{patient_name}},<br><br>
Your follow-up consultation with Dr. {{doctor_name}} is due.<br><br>
To schedule your appointment call us at {{hospital_contact_number}}.<br><br>
Best regards,<br>{{facility_name}} Team`
        },
        lab_report_availability: {
            subject: "Your {{lab_scan}} Report is Ready - {{facility_name}}",
            body: `Dear {{patient_name}},<br><br>
Your {{lab_scan}} report is ready for viewing or download.<br><br>
{{report_link}}<br><br>
For any assistance, please contact {{hospital_contact_number}}.<br><br>
Best regards,<br>{{facility_name}} Team`
        },
        make_payment: {
            subject: "Complete Your Payment - {{facility_name}}",
            body: `Dear {{patient_name}},<br><br>
To proceed with your {{service_name}}, please complete payment here: {{payment_link}}<br><br>
If you have any questions, contact {{hospital_contact_number}}.<br><br>
Thank you,<br>{{facility_name}} Team`
        },
        payment_notification: {
            subject: "Payment {{status}} - {{facility_name}}",
            body: `Dear {{patient_name}},<br><br>
Your payment for {{service_name}} has been marked as {{status}}.<br><br>
Transaction ID: {{transaction_id}}<br>
Amount: {{amount}}<br><br>
For billing queries, please call {{hospital_contact_number}}.<br><br>
Best regards,<br>{{facility_name}} Billing Team`
        },
        health_tips_or_events: {
            subject: "Health Tips & Updates from {{facility_name}}",
            body: `Dear {{recipient_name}},<br><br>
Here's your latest update from {{facility_name}}:<br><br>
{{health_tip_event_details}}<br><br>
For more details, contact {{hospital_contact_number}}.<br><br>
Stay healthy and informed!<br>
{{facility_name}} Team`
        }
    };
}