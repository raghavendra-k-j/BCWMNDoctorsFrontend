// features/admin/whatsapp-templates/whatsapptemplateedit_store.ts
import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import {
  getWhatsappTemplate,
  updateWhatsappTemplate,
} from "@/domain/whatsapp/services/whatsapp-create-edit-service";
import type { WhatsappTemplate } from "@/domain/whatsapp/models/whatsapp-model";

export class WhatsappEditStore {
  id: string | null = null;
  useCase = "";
  status = "";
  message = "";
  customVariables = "";
  isLoading = false;
  isPreviewOpen = false;
  errors: Record<string, string> = {};

  constructor(id: string | null) {
    makeAutoObservable(this);
    this.id = id;
  }

  /** Load existing WhatsApp template data */
  async loadTemplate() {
    if (!this.id) return;

    runInAction(() => (this.isLoading = true));
    try {
      const data = await getWhatsappTemplate(this.id);
      runInAction(() => {
        this.useCase = data.useCase || "";
        this.status = data.status || "";
        this.message = data.message || "";
        this.customVariables = data.customVariables || "";
      });

      logger.info("WhatsApp template loaded successfully", { id: this.id });
    } catch (error: any) {
      const appError = AppError.fromAny(error);
      toast.error(appError.message || "Failed to load template");
      logger.error("Failed to load WhatsApp template", appError);
    } finally {
      runInAction(() => (this.isLoading = false));
    }
  }

  /** Set field value directly */
  setField(name: string, value: string) {
    (this as any)[name] = value;
    logger.info("Field updated", { field: name, value });
  }

  /** Validate individual fields */
  validateField(name: string, value: string): string {
    switch (name) {
      case "useCase":
        return !value ? "Use case is required" : "";
      case "status":
        return !value ? "Status is required" : "";
      case "message":
        if (!value.trim()) return "Message is required";
        if (value.trim().length < 5)
          return "Message must be at least 5 characters";
        return "";
      default:
        return "";
    }
  }

  /** Validate all fields before submission */
  validateForm(): boolean {
    const newErrors: Record<string, string> = {
      useCase: this.validateField("useCase", this.useCase),
      status: this.validateField("status", this.status),
      message: this.validateField("message", this.message),
    };

    runInAction(() => (this.errors = newErrors));

    const isValid = !Object.values(newErrors).some((e) => e);

    if (!isValid) {
      logger.warn("WhatsApp template form validation failed", { errors: newErrors });
    }

    return isValid;
  }

  /** Field blur handler */
  blurField(name: string, value: string) {
    const error = this.validateField(name, value);
    runInAction(() => {
      if (error) this.errors[name] = error;
      else delete this.errors[name];
    });
    logger.info("Field blurred and validated", { field: name, value, error });
  }

  /** Save template changes */
  async save(): Promise<boolean> {
    if (!this.id) return false;

    if (!this.validateForm()) {
      toast.error("Please fix validation errors before submitting");
      return false;
    }

    runInAction(() => (this.isLoading = true));

    try {
      const payload: WhatsappTemplate = {
        useCase: this.useCase,
        status: this.status,
        message: this.message,
        customVariables: this.customVariables,
      };

      await updateWhatsappTemplate(this.id, payload);
      toast.success("Template updated successfully");
      logger.info("WhatsApp template updated successfully", { id: this.id, payload });

      return true;
    } catch (error: any) {
      const appError = AppError.fromAny(error);
      toast.error(appError.message || "Failed to update template");
      logger.error("Failed to update WhatsApp template", appError);
      return false;
    } finally {
      runInAction(() => (this.isLoading = false));
    }
  }

  previewTemplate(): boolean {
    if (!this.validateForm()) {
      toast.error("Please fix validation errors before previewing");
      logger.warn("Cannot preview WhatsApp template: validation failed", { errors: this.errors });
      return false;
    }

    runInAction(() => (this.isPreviewOpen = true));
    logger.info("WhatsApp template preview opened", {
      useCase: this.useCase,
      status: this.status,
      message: this.message,
    });

    return true;
  }

  closePreview() {
    runInAction(() => (this.isPreviewOpen = false));
    logger.info("WhatsApp template preview closed");
  }
}
