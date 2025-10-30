import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { SmsTemplateService } from "@/domain/sms/services/sms-template-service";
import type { SmsTemplate } from "@/domain/sms/models/sms-template";

interface FormErrors {
  useCase?: string;
  status?: string;
  message?: string;
}

export class SmsTemplateEditStore {
  id: string | null = null;
  formData: Partial<SmsTemplate> = {
    useCase: undefined,
    status: undefined,
    message: "",
    variables: "",
  };

  errors: FormErrors = {};
  isLoading = false;
  isSaving = false;
  isPreviewOpen = false;
  touched = {
    useCase: false,
    status: false,
    message: false,
  };

  service = new SmsTemplateService();

  constructor(id: string | null) {
    makeAutoObservable(this);
    this.id = id;
  }

  setField(name: keyof typeof this.formData, value: any) {
    this.formData[name] = value;

    if (this.touched[name as keyof typeof this.touched]) {
      this.errors[name as keyof FormErrors] = this.validateField(name, value);
    }

    logger.info("Edit form field updated", { field: name, value });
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
      case "message":
        if (!value?.trim()) return "Message is required";
        if (value.trim().length < 3)
          return "Message must be at least 3 characters";
        return "";
      default:
        return "";
    }
  }

  validateForm(): boolean {
    const newErrors: FormErrors = {
      useCase: this.validateField("useCase", this.formData.useCase),
      status: this.validateField("status", this.formData.status),
      message: this.validateField("message", this.formData.message),
    };
    this.errors = newErrors;
    const isValid = !Object.values(newErrors).some((e) => e);

    if (!isValid) {
      logger.warn("Edit form validation failed", { errors: newErrors });
    }

    return isValid;
  }

  async loadTemplate() {
    if (!this.id) return;
    runInAction(() => {
      this.isLoading = true;
    });

    try {
      const data = await this.service.getSmsTemplate(this.id);
      runInAction(() => {
        this.formData = {
          useCase: data.useCase,
          status: data.status,
          message: data.message,
          variables: data.variables,
        };
      });
      logger.info("Loaded SMS template successfully", { id: this.id });
    } catch (error) {
      const appError = AppError.fromAny(error);
      toast.error("Failed to load SMS template");
      logger.error("Failed to load SMS template", appError);
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }

  async handleSubmit(onSuccess: () => void) {
    if (!this.id) return;

    runInAction(() => {
      this.touched = { useCase: true, status: true, message: true };
    });

    if (!this.validateForm()) {
      toast.error("Please fix validation errors before saving");
      return;
    }

    runInAction(() => {
      this.isSaving = true;
    });

    try {
      logger.info("Updating SMS template", { id: this.id, data: this.formData });
      await this.service.updateSmsTemplate(this.id, this.formData as SmsTemplate);

      toast.success("SMS template updated successfully");
      logger.info("SMS template updated successfully", { id: this.id });
      onSuccess();
    } catch (error) {
      const appError = AppError.fromAny(error);
      logger.error("Failed to update SMS template", appError);
      toast.error(appError.message || "Failed to update SMS template");
    } finally {
      runInAction(() => {
        this.isSaving = false;
      });
    }
  }

  togglePreview(open?: boolean) {
    const newState = open !== undefined ? open : !this.isPreviewOpen;
    runInAction(() => {
      this.isPreviewOpen = newState;
    });
    logger.info("Edit preview toggled", { isPreviewOpen: newState });
  }

  async fetchUseCases() {
    return this.service.fetchUseCases();
  }

  async fetchStatuses() {
    return this.service.fetchStatuses();
  }
}
