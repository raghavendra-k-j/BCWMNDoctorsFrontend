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

export class EmailTemplateCreateStore {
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
  isPreviewOpen = false;
  service = new EmailTemplateService();

  constructor() {
    makeAutoObservable(this);
  }

  setField(name: keyof typeof this.formData, value: any) {
    this.formData[name] = value;
    if (this.touched[name as keyof typeof this.touched]) {
      this.errors[name as keyof FormErrors] = this.validateField(name, value);
    }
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
    return !Object.values(newErrors).some(Boolean);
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
      const exists = await this.service.checkUseCaseExists(this.formData.useCase.value);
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
        this.touched = { useCase: false, status: false, subject: false, body: false };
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
