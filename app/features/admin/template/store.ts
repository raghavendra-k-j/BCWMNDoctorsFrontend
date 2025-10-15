import { makeObservable, observable, action, computed } from "mobx";
import { EmailTemplate, Variable } from "./models";

export class TemplateStore {
    templates: EmailTemplate[] = [];
    selectedTemplateId: string | null = null;
    editedTemplate: string = "";

    constructor() {
        makeObservable(this, {
            templates: observable,
            selectedTemplateId: observable,
            editedTemplate: observable,
            selectedTemplate: computed,
            availableVariables: computed,
            preview: computed,
            selectTemplate: action,
            updateEditedTemplate: action,
            insertVariable: action,
        });

        // Initialize with some predefined templates (hardcoded for now)
        this.templates = [
            new EmailTemplate(
                "welcome",
                "Welcome Email",
                "Dear {{name}},\n\nWelcome to our clinic! Your appointment is scheduled for {{date}} at {{time}}.\n\nBest regards,\nClinic Team",
                [
                    new Variable("name", "Patient Name", "John Doe"),
                    new Variable("date", "Appointment Date", "2023-10-15"),
                    new Variable("time", "Appointment Time", "10:00 AM"),
                ]
            ),
            new EmailTemplate(
                "reminder",
                "Appointment Reminder",
                "Hi {{patientName}},\n\nThis is a reminder for your appointment with Dr. {{doctorName}} on {{appointmentDate}}.\n\nPlease arrive 15 minutes early.\n\nRegards,\nClinic Staff",
                [
                    new Variable("patientName", "Patient Name", "Jane Smith"),
                    new Variable("doctorName", "Doctor Name", "Dr. Johnson"),
                    new Variable("appointmentDate", "Appointment Date", "2023-10-16"),
                ]
            ),
        ];
    }

    get selectedTemplate(): EmailTemplate | undefined {
        return this.selectedTemplateId ? this.templates.find(t => t.id === this.selectedTemplateId) : undefined;
    }

    get availableVariables(): Variable[] {
        return this.selectedTemplate ? this.selectedTemplate.variableOptions : [];
    }

    get preview(): string {
        const template = this.selectedTemplate;
        if (!template) return "";
        let result = this.editedTemplate;
        for (const variable of template.variableOptions) {
            result = result.replace(new RegExp(`{{${variable.key}}}`, 'g'), variable.sampleValue);
        }
        return result;
    }

    selectTemplate(id: string) {
        this.selectedTemplateId = id;
        const template = this.selectedTemplate;
        if (template) {
            this.editedTemplate = template.template;
        }
    }

    updateEditedTemplate(text: string) {
        this.editedTemplate = text;
    }

    insertVariable(variable: string, cursorPosition: number) {
        const before = this.editedTemplate.slice(0, cursorPosition);
        const after = this.editedTemplate.slice(cursorPosition);
        this.editedTemplate = `${before}{{${variable}}}${after}`;
    }
}