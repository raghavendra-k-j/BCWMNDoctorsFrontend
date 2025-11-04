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

export class EmailTemplateCreateStore {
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
  isPreviewOpen = false;

  service = new EmailTemplateService();

  constructor() {
    makeAutoObservable(this);
  }

  setField(name: keyof typeof this.formData, value: any) {
    this.formData[name] = value;
    if (this.touched[name as keyof typeof this.touched]) {
      this.errors[name as keyof EmailTemplateErrors] =
        validateEmailTemplateField(name as keyof EmailTemplate, value);
    }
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
      logger.warn("Email template form validation failed", {
        errors: this.errors,
      });
    return isValid;
  }

  async handleSubmit(onSuccess: () => void) {
    runInAction(() => {
      this.touched = { useCase: true, status: true, subject: true, body: true };
    });

    if (!this.validateForm()) {
      toast.error("Please fix validation errors before submitting");
      return;
    }

    // ✅ Check for duplicate use case
    if (this.formData.useCase) {
      const exists = await this.service.checkUseCaseExists(
        this.formData.useCase.value
      );
      if (exists) {
        runInAction(() => {
          this.errors.useCase = "A template with this use case already exists";
        });
        toast.error("A template with this use case already exists");
        return;
      }
    }

    runInAction(() => (this.isLoading = true));

    try {
      await this.service.createEmailTemplate(this.formData as EmailTemplate);
      toast.success("Email template created successfully");

      runInAction(() => {
        this.formData = {
          useCase: undefined,
          status: undefined,
          subject: "",
          body: "",
          placeholders: "",
        };
        this.errors = {};
        this.touched = {
          useCase: false,
          status: false,
          subject: false,
          body: false,
        };
      });

      onSuccess();
    } catch (err) {
      const appError = AppError.fromAny(err);
      toast.error(appError.message || "Failed to create email template");
      logger.error("Email template creation failed", appError);
    } finally {
      runInAction(() => (this.isLoading = false));
    }
  }

  togglePreview(open?: boolean) {
    const newState = open !== undefined ? open : !this.isPreviewOpen;
    runInAction(() => (this.isPreviewOpen = newState));
  }

  async fetchUseCases() {
    return this.service.fetchUseCases();
  }

  async fetchStatuses() {
    return this.service.fetchStatuses();
  }
}
