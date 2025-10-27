// features/admin/whatsapp-templates/whatsappcreate_store.ts
import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { createWhatsappTemplate } from "@/domain/whatsapp/services/whatsapp-create-edit-service";
import type { WhatsappTemplate } from "@/domain/whatsapp/models/whatsapp-model";

export class WhatsappCreateStore {
  useCase = "";
  status = "";
  message = "";
  customVariables = "";
  errors: Record<string, string> = {};
  touched = {
    useCase: false,
    status: false,
    message: false,
  };
  isLoading = false;
  isPreviewOpen = false;

  constructor() {
    makeAutoObservable(this);
  }

  setField(name: string, value: string) {
    (this as any)[name] = value;

    if (this.touched[name as keyof typeof this.touched]) {
      this.errors[name] = this.validateField(name, value);
    }

    logger.info("Field updated", { field: name, value });
  }

  blurField(name: string, value: string) {
    this.touched[name as keyof typeof this.touched] = true;
    this.errors[name] = this.validateField(name, value);

    logger.info("Field blurred and validated", { field: name, value, error: this.errors[name] });
  }

  validateField(name: string, value: string): string {
    switch (name) {
      case "useCase":
        return !value ? "Use case is required" : "";
      case "status":
        return !value ? "Status is required" : "";
      case "message":
        if (!value.trim()) return "Message is required";
        if (value.trim().length < 5) return "Message must be at least 5 characters";
        return "";
      default:
        return "";
    }
  }

  validateForm(): boolean {
    const newErrors: Record<string, string> = {
      useCase: this.validateField("useCase", this.useCase),
      status: this.validateField("status", this.status),
      message: this.validateField("message", this.message),
    };

    runInAction(() => {
      this.errors = newErrors;
    });

    const isValid = !Object.values(newErrors).some((e) => e);

    if (!isValid) {
      logger.warn("WhatsApp template form validation failed", { errors: newErrors });
    }

    return isValid;
  }

  async save(): Promise<boolean> {
    this.touched = { useCase: true, status: true, message: true };

    if (!this.validateForm()) {
      toast.error("Please fix validation errors before submitting");
      return false;
    }

    runInAction(() => {
      this.isLoading = true;
    });

    try {
      const payload: WhatsappTemplate = {
        useCase: this.useCase,
        status: this.status,
        message: this.message,
        customVariables: this.customVariables,
      };

      await createWhatsappTemplate(payload);
      toast.success("WhatsApp message template created");
      logger.info("WhatsApp template created successfully", { payload });

      return true;
    } catch (error: any) {
      const appError = AppError.fromAny(error);
      toast.error(appError.message || "Failed to create template");
      logger.error("Failed to create WhatsApp template", appError);
      return false;
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }

  previewTemplate(): boolean {
    this.touched = { useCase: true, status: true, message: true };

    if (!this.validateForm()) {
      toast.error("Please fix validation errors before previewing");
      return false;
    }

    runInAction(() => {
      this.isPreviewOpen = true;
    });

    logger.info("WhatsApp template preview opened", {
      useCase: this.useCase,
      status: this.status,
      message: this.message,
    });

    return true;
  }

  closePreview() {
    runInAction(() => {
      this.isPreviewOpen = false;
    });

    logger.info("WhatsApp template preview closed");
  }

  reset() {
    runInAction(() => {
      this.useCase = "";
      this.status = "";
      this.message = "";
      this.customVariables = "";
      this.errors = {};
      this.touched = { useCase: false, status: false, message: false };
      this.isLoading = false;
      this.isPreviewOpen = false;
    });

    logger.info("WhatsApp template store reset to initial state");
  }
}
