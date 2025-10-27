// features/admin/sms-templates/store.ts

import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { createSmsTemplate } from "@/domain/sms/services/sms-create-edit-service";

interface FormErrors {
  useCase?: string;
  status?: string;
  message?: string;
}

export class SmsTemplateStore {
  formData = {
    useCase: "",
    status: "",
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

  constructor() {
    makeAutoObservable(this);
  }

  setField(name: string, value: string) {
    (this.formData as any)[name] = value;

    if ((this.touched as any)[name]) {
      this.errors[name as keyof FormErrors] = this.validateField(name, value);
    }

    logger.info("Form field updated", { field: name, value });
  }

  setTouched(name: string) {
    this.touched[name as keyof typeof this.touched] = true;
    const value = (this.formData as any)[name];
    this.errors[name as keyof FormErrors] = this.validateField(name, value);
  }

  validateField(name: string, value: string): string {
    switch (name) {
      case "useCase":
        return !value ? "Use case is required" : "";
      case "status":
        return !value ? "Status is required" : "";
      case "message":
        if (!value.trim()) return "Message is required";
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

    runInAction(() => {
      this.isLoading = true;
    });

    try {
      logger.info("Creating new SMS template", { formData: this.formData });

      await createSmsTemplate(this.formData);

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
}
