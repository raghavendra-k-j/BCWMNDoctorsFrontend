// features/admin/sms-templates/smstemplateedit_store.ts
import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import {
  getSmsTemplate,
  updateSmsTemplate,
} from "@/domain/sms/services/sms-create-edit-service";
import type { SmsTemplate } from "@/domain/sms/models/sms-model";

export class SmsTemplateEditStore {
  id: string | null = null;
  useCase = "";
  status = "";
  message = "";
  variables = "";
  isLoading = false;
  isSaving = false;
  isPreviewOpen = false;
  errors: Record<string, string> = {};

  constructor(id: string | null) {
    makeAutoObservable(this);
    this.id = id;
  }

  async loadTemplate() {
    if (!this.id) return;

    runInAction(() => {
      this.isLoading = true;
    });

    try {
      const data = await getSmsTemplate(this.id);
      runInAction(() => {
        this.useCase = data.useCase || "";
        this.status = data.status || "";
        this.message = data.message || "";
        this.variables = data.variables || "";
      });
      logger.info("Loaded SMS template successfully", { id: this.id, data });
    } catch (error) {
      const appError = AppError.fromAny(error);
      toast.error("Failed to load SMS template");
      logger.error("Error loading SMS template", appError);
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }

  setField(name: string, value: string) {
    (this as any)[name] = value;
    logger.info("Field updated", { field: name, value });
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
      logger.warn("SMS template form validation failed", { errors: newErrors });
    }

    return isValid;
  }

  async save(): Promise<boolean> {
    if (!this.id) return false;

    if (!this.validateForm()) {
      toast.error("Please fix validation errors before submitting");
      return false;
    }

    runInAction(() => {
      this.isSaving = true;
    });

    try {
      const payload: SmsTemplate = {
        useCase: this.useCase,
        status: this.status,
        message: this.message,
        variables: this.variables,
      };

      await updateSmsTemplate(this.id, payload);

      toast.success("SMS template updated successfully");
      logger.info("SMS template updated successfully", { id: this.id, payload });

      return true;
    } catch (error) {
      const appError = AppError.fromAny(error);
      toast.error(appError.message || "Failed to update SMS template");
      logger.error("Failed to update SMS template", appError);
      return false;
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
    logger.info("SMS template preview toggled", { isPreviewOpen: newState });
  }

  reset() {
    runInAction(() => {
      this.useCase = "";
      this.status = "";
      this.message = "";
      this.variables = "";
      this.errors = {};
      this.isPreviewOpen = false;
      this.isLoading = false;
      this.isSaving = false;
    });

    logger.info("SMS template edit store reset to initial state");
  }
}
