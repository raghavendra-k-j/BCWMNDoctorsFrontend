import { AppError } from "@/core/error/app-error";
import { EmailTemplateStatus } from "@/domain/common/models/email-template-status";
import { EmailTemplateUseCase } from "@/domain/common/models/email-template-use-case";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { computed, makeObservable, observable, runInAction } from "mobx";
import { getEmailTemplate } from "@/domain/common/services/email-templates-service";
import type { NavigateFunction } from "react-router";
import { toast } from "sonner";

type AdminUpsertEmailTemplateStoreProps = {
    navigate: NavigateFunction;
    templateId?: number;
}

export class AdminUpsertEmailTemplateStore {
    navigate: NavigateFunction;
    templateId?: number;
    useCase = new InputValue<EmailTemplateUseCase | null>(null);
    subject = new InputValue<string>("");
    body = new InputValue<string>("");
    status = new InputValue<EmailTemplateStatus | null>(EmailTemplateStatus.ACTIVE);

    initLoadState: DataState<undefined> = DataState.init();
    submitState: DataState<number> = DataState.init();

    constructor({ navigate, templateId }: AdminUpsertEmailTemplateStoreProps) {
        this.navigate = navigate;
        this.templateId = templateId;
        this.initFormSchema();
        if (templateId) {
            this.loadTemplateData();
        } else {
            this.initLoadState = DataState.data(undefined);
        }
        makeObservable(this, {
            isEditMode: computed,
            availableVariables: computed,
            initLoadState: observable.ref,
            submitState: observable.ref,
        });
    }

    get isEditMode(): boolean {
        return this.templateId !== undefined;
    }

    async loadTemplateData() {
        // Mock loading template data
        try {
            this.initLoadState = DataState.loading();

            if (!this.templateId) {
                // nothing to load
                runInAction(() => {
                    this.initLoadState = DataState.data(undefined);
                });
                return;
            }

            const res = await getEmailTemplate(this.templateId);
            if (res.isError()) {
                runInAction(() => {
                    this.initLoadState = DataState.error(res.getError());
                });
                return;
            }

            const tpl = res.getData();
            runInAction(() => {
                // map values into InputValue wrappers
                this.useCase.value = tpl.useCase;
                this.subject.value = tpl.subject;
                this.body.value = tpl.body;
                this.status.value = tpl.status;
                this.initLoadState = DataState.data(undefined);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.initLoadState = DataState.error(appError);
            });
        }
    }

    initFormSchema() {
        this.useCase.validator = (value) => {
            if (!value) return "Use case is required";
            return null;
        };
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
        this.status.validator = (value) => {
            if (!value) return "Status is required";
            return null;
        };
    }

    async submitForm() {
        const fields = [this.useCase, this.subject, this.body, this.status];
        const isValid = validateInputValues(fields);
        if (!isValid) return;

        try {
            this.submitState = DataState.loading();
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 800));
            
            // Mock success
            const templateId = this.templateId || Math.floor(Math.random() * 1000);
            
            this.submitState = DataState.data(templateId);
            
            const message = this.isEditMode 
                ? "Email template updated successfully!"
                : "Email template created successfully!";
            toast.success(message);
            
            this.navigate("/admin/email-templates");
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            this.submitState = DataState.error(appError);
            toast.error(appError.message);
        }
    }

    previewTemplate() {
        // This would open a modal or preview pane
        console.log("Preview template:", {
            useCase: this.useCase.value?.label,
            subject: this.subject.value,
            body: this.body.value
        });
        toast.info("Preview feature coming soon!");
    }

    /**
     * Extract available template variables from subject and body.
     */
    get availableVariables(): string[] {
        const subjectText = this.subject?.value ?? "";
        const bodyText = this.body?.value ?? "";
        const vars = new Set<string>([
            ...AdminUpsertEmailTemplateStore.extractVariablesFromText(subjectText),
            ...AdminUpsertEmailTemplateStore.extractVariablesFromText(bodyText),
        ]);
        return Array.from(vars).sort();
    }

    static extractVariablesFromText(text: string): string[] {
        if (!text) return [];
        const re = /\{\{\s*([^}]+?)\s*\}\}/g;
        const results: string[] = [];
        let m: RegExpExecArray | null;
        while ((m = re.exec(text)) !== null) {
            const v = m[1].trim();
            if (v) results.push(v);
        }
        return Array.from(new Set(results));
    }
}
