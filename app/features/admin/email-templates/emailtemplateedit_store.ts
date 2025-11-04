import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import type { EmailTemplate } from "@/domain/email/models/model";
import { EmailTemplateService } from "@/domain/email/services/service";
import {
  validateEmailTemplateField,
  validateEmailTemplateForm,
  isEmailTemplateFormValid,
  type EmailTemplateErrors,
} from "@/domain/validation/email-template-validation";

export class EmailTemplateEditStore {
  id: string | null = null;
  formData: Partial<EmailTemplate> = {
    useCase: undefined,
    status: undefined,
    subject: "",
    body: "",
    placeholders: "",
  };

  errors: EmailTemplateErrors = {};
  touched = {
    useCase: false,
    status: false,
    subject: false,
    body: false,
  };

  isLoading = false;
  isSaving = false;
  isPreviewOpen = false;

  service = new EmailTemplateService();

  constructor(id: string | null) {
    makeAutoObservable(this);
    this.id = id;
  }

  setField(name: keyof typeof this.formData, value: any) {
    this.formData[name] = value;
    if (this.touched[name as keyof typeof this.touched]) {
      this.errors[name as keyof EmailTemplateErrors] =
        validateEmailTemplateField(name as keyof EmailTemplate, value);
    }
    logger.info("Email edit field updated", { field: name, value });
  }

  setTouched(name: keyof typeof this.touched) {
    this.touched[name] = true;
    const value = this.formData[name];
    this.errors[name as keyof EmailTemplateErrors] =
      validateEmailTemplateField(name as keyof EmailTemplate, value);
  }

  validateForm(): boolean {
    this.errors = validateEmailTemplateForm(this.formData);
    const isValid = isEmailTemplateFormValid(this.errors);
    if (!isValid)
      logger.warn("Email template validation failed", { errors: this.errors });
    return isValid;
  }

  async loadTemplate() {
    if (!this.id) return;

    runInAction(() => {
      this.isLoading = true;
    });

    try {
      const data = await this.service.getEmailTemplate(this.id);
      runInAction(() => {
        this.formData = {
          useCase: data.useCase,
          status: data.status,
          subject: data.subject,
          body: data.body,
          placeholders: data.placeholders,
        };
      });
      logger.info("Loaded email template successfully", { id: this.id });
    } catch (error) {
      const appError = AppError.fromAny(error);
      toast.error("Failed to load email template");
      logger.error("Failed to load email template", appError);
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }

  async handleSubmit(onSuccess: () => void) {
    if (!this.id) return;

    runInAction(() => {
      this.touched = { useCase: true, status: true, subject: true, body: true };
    });

    if (!this.validateForm()) {
      toast.error("Please fix validation errors before saving");
      return;
    }

    runInAction(() => {
      this.isSaving = true;
    });

    try {
      await this.service.updateEmailTemplate(
        this.id,
        this.formData as EmailTemplate
      );
      toast.success("Email template updated successfully");
      logger.info("Email template updated successfully", { id: this.id });
      onSuccess();
    } catch (error) {
      const appError = AppError.fromAny(error);
      toast.error(appError.message || "Failed to update email template");
      logger.error("Failed to update email template", appError);
    } finally {
      runInAction(() => {
        this.isSaving = false;
      });
    }
  }

  togglePreview(open?: boolean) {
    runInAction(() => {
      this.isPreviewOpen = open !== undefined ? open : !this.isPreviewOpen;
    });
    logger.info("Email preview toggled", { isPreviewOpen: this.isPreviewOpen });
  }

  async fetchUseCases() {
    return this.service.fetchUseCases();
  }

  async fetchStatuses() {
    return this.service.fetchStatuses();
  }
}
