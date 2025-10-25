import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
import { EmailTemplateService } from "@/domain/email/services/createservice";
import type { EmailTemplate } from "@/domain/email/models/createmodel";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";

export class EmailTemplateEditStore {
  id: string | null = null;
  subject = "";
  body = "";
  useCase = "";
  status = "";
  customVariables = "";
  errors: Record<string, string> = {};
  touched: Record<string, boolean> = {};
  isLoading = false;
  isSaving = false;
  isPreviewOpen = false;

  constructor(id: string | null) {
    makeAutoObservable(this);
    this.id = id;
  }

  /** Load template from service */
  async loadTemplate() {
    if (!this.id) return;

    runInAction(() => (this.isLoading = true));

    try {
      const data = await EmailTemplateService.getById(this.id);
      runInAction(() => {
        this.subject = data.subject || "";
        this.body = data.body || "";
        this.useCase = data.useCase || "";
        this.status = data.status || "";
        this.customVariables = data.customVariables || "";
      });
      logger.info("Email template loaded successfully", { id: this.id });
    } catch (err: any) {
      const appError = AppError.fromAny(err);
      toast.error(appError.message || "Failed to load template");
      logger.error("Failed to load email template", appError);
    } finally {
      runInAction(() => (this.isLoading = false));
    }
  }

  setField(field: string, value: string) {
    (this as any)[field] = value;
    if (this.touched[field]) this.validateField(field);
    logger.info("Field updated", { field, value });
  }

  blurField(field: string) {
    this.touched[field] = true;
    this.validateField(field);
    logger.info("Field blurred and validated", { field, error: this.errors[field] });
  }

  validateField(field: string) {
    const value = ((this as any)[field] ?? "").toString();
    switch (field) {
      case "subject":
        this.errors.subject =
          !value.trim()
            ? "Subject is required"
            : value.trim().length < 5
            ? "Subject must be at least 5 characters"
            : "";
        break;
      case "useCase":
        this.errors.useCase = !value ? "Use case is required" : "";
        break;
      case "status":
        this.errors.status = !value ? "Status is required" : "";
        break;
      case "body":
        this.errors.body =
          !value.trim()
            ? "Body is required"
            : value.trim().length < 10
            ? "Body must be at least 10 characters"
            : "";
        break;
      default:
        break;
    }
  }

  validateForm(): boolean {
    ["subject", "useCase", "status", "body"].forEach((f) => this.validateField(f));
    const isValid = !Object.values(this.errors).some(Boolean);
    if (!isValid) {
      logger.warn("Email template form validation failed", { errors: this.errors });
    }
    return isValid;
  }

  async save(): Promise<boolean> {
    if (!this.validateForm()) {
      toast.error("Please fix validation errors before saving");
      logger.warn("Cannot save email template: validation failed", { errors: this.errors });
      return false;
    }

    if (!this.id) {
      const errorMsg = "Invalid template id";
      toast.error(errorMsg);
      logger.error(errorMsg);
      return false;
    }

    runInAction(() => (this.isSaving = true));

    try {
      await EmailTemplateService.update(this.id, {
        subject: this.subject,
        body: this.body,
        useCase: this.useCase,
        status: this.status,
        customVariables: this.customVariables,
      } as EmailTemplate);

      toast.success("Template updated successfully");
      logger.info("Email template updated successfully", { id: this.id });
      return true;
    } catch (err: any) {
      const appError = AppError.fromAny(err);
      toast.error(appError.message || "Failed to save template");
      logger.error("Failed to save email template", appError);
      return false;
    } finally {
      runInAction(() => (this.isSaving = false));
    }
  }

  previewTemplate() {
    if (!this.validateForm()) {
      toast.error("Please fix validation errors before previewing");
      logger.warn("Cannot preview email template: validation failed", { errors: this.errors });
      return;
    }

    runInAction(() => (this.isPreviewOpen = true));
    logger.info("Email template preview opened", { subject: this.subject, useCase: this.useCase });
  }

  closePreview() {
    runInAction(() => (this.isPreviewOpen = false));
    logger.info("Email template preview closed");
  }
}
