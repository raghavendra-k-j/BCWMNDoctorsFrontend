import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import type { EmailTemplate } from "@/domain/email/models/model";
import { EmailTemplateService } from "@/domain/email/services/service";

interface FormErrors {
  useCase?: string;
  status?: string;
  subject?: string;
  body?: string;
}

export class EmailTemplateEditStore {
  id: string | null = null;
  formData: Partial<EmailTemplate> = {
    useCase: undefined,
    status: undefined,
    subject: "",
    body: "",
    placeholders: "",
  };

  errors: FormErrors = {};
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
      this.errors[name as keyof FormErrors] = this.validateField(name, value);
    }

    logger.info("Email edit field updated", { field: name, value });
  }

  setTouched(name: keyof typeof this.touched) {
    this.touched[name] = true;
    const value = this.formData[name];
    this.errors[name as keyof FormErrors] = this.validateField(name, value);
  }

  validateField(name: keyof typeof this.formData, value: any): string {
    switch (name) {
      case "useCase":
        return !value ? "Use case is required" : "";
      case "status":
        return !value ? "Status is required" : "";
      case "subject":
        if (!value?.trim()) return "Subject is required";
        if (value.trim().length < 5) return "Subject must be at least 5 characters";
        return "";
      case "body":
        if (!value?.trim()) return "Body is required";
        if (value.trim().length < 10) return "Body must be at least 10 characters";
        return "";
      default:
        return "";
    }
  }

  validateForm(): boolean {
    const newErrors: FormErrors = {
      useCase: this.validateField("useCase", this.formData.useCase),
      status: this.validateField("status", this.formData.status),
      subject: this.validateField("subject", this.formData.subject),
      body: this.validateField("body", this.formData.body),
    };
    this.errors = newErrors;
    const isValid = !Object.values(newErrors).some((e) => e);

    if (!isValid) logger.warn("Email template validation failed", { errors: newErrors });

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
      await this.service.updateEmailTemplate(this.id, this.formData as EmailTemplate);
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
