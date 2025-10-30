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

export class SmsTemplateStore {
  formData: Partial<SmsTemplate> = {
    useCase: undefined,
    status: undefined,
    message: "",
    variables: "",
  };

  errors: FormErrors = {};
  isLoading = false;
  isPreviewOpen = false;
  touched = {
    useCase: false,
    status: false,
    message: false,
  };

  service = new SmsTemplateService();

  constructor() {
    makeAutoObservable(this);
  }

  setField(name: keyof typeof this.formData, value: any) {
    this.formData[name] = value;

    if (this.touched[name as keyof typeof this.touched]) {
      this.errors[name as keyof FormErrors] = this.validateField(name, value);
    }

    logger.info("Form field updated", { field: name, value });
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
        if (value.trim().length < 3) return "Message must be at least 3 characters";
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
      logger.warn("Form validation failed", { errors: newErrors });
    }

    return isValid;
  }

  async handleSubmit(onSuccess: () => void) {
    runInAction(() => {
      this.touched = { useCase: true, status: true, message: true };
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

    runInAction(() => {
      this.isLoading = true;
    });

    try {
      logger.info("Creating new SMS template", { formData: this.formData });

      await this.service.createSmsTemplate(this.formData as SmsTemplate);

      runInAction(() => {
        this.formData = {
          useCase: undefined,
          status: undefined,
          message: "",
          variables: "",
        };
        this.touched = { useCase: false, status: false, message: false };
        this.errors = {};
      });

      toast.success("SMS message template created successfully");
      logger.info("SMS template created successfully", { useCase: this.formData.useCase });

      onSuccess();
    } catch (error) {
      const appError = AppError.fromAny(error);
      logger.error("Failed to create SMS template", appError);
      toast.error(appError.message || "Failed to create SMS template");
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }

  togglePreview(open?: boolean) {
    const newState = open !== undefined ? open : !this.isPreviewOpen;
    runInAction(() => {
      this.isPreviewOpen = newState;
    });
    logger.info("Preview state toggled", { isPreviewOpen: newState });
  }

  async fetchUseCases() {
    return this.service.fetchUseCases();
  }

  async fetchStatuses() {
    return this.service.fetchStatuses();
  }
}
