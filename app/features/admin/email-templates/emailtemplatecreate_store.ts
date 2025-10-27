import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";

export class EmailTemplateCreateStore {
  subject = "";
  body = "";
  useCase = "";
  status = "";
  customVariables = "";
  errors: Record<string, string> = {};
  touched = {
    subject: false,
    useCase: false,
    status: false,
    body: false,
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
      case "subject":
        if (!value.trim()) return "Subject is required";
        if (value.trim().length < 5) return "Subject must be at least 5 characters";
        if (value.trim().length > 200) return "Subject must be less than 200 characters";
        return "";
      case "useCase":
        return !value ? "Use case is required" : "";
      case "status":
        return !value ? "Status is required" : "";
      case "body":
        if (!value.trim()) return "Email body is required";
        if (value.trim().length < 10) return "Email body must be at least 10 characters";
        return "";
      default:
        return "";
    }
  }

  validateForm(): boolean {
    const newErrors: Record<string, string> = {
      subject: this.validateField("subject", this.subject),
      useCase: this.validateField("useCase", this.useCase),
      status: this.validateField("status", this.status),
      body: this.validateField("body", this.body),
    };
    runInAction(() => (this.errors = newErrors));

    const isValid = !Object.values(newErrors).some((e) => e);
    if (!isValid) {
      logger.warn("Email template form validation failed", { errors: newErrors });
    }
    return isValid;
  }

  async save(): Promise<boolean> {
    this.touched = { subject: true, useCase: true, status: true, body: true };

    if (!this.validateForm()) {
      toast.error("Please fix validation errors before submitting");
      return false;
    }

    runInAction(() => (this.isLoading = true));

    try {
      const response = await fetch("/api/email-templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: this.subject.trim(),
          useCase: this.useCase,
          status: this.status,
          body: this.body,
          customVariables: this.customVariables.trim(),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to create template");
      }

      toast.success("Email template created successfully");
      logger.info("Email template created successfully", {
        subject: this.subject,
        useCase: this.useCase,
        status: this.status,
      });

      return true;
    } catch (err: any) {
      const appError = AppError.fromAny(err);
      toast.error(appError.message || "Failed to create template");
      logger.error("Failed to create email template", appError);
      return false;
    } finally {
      runInAction(() => (this.isLoading = false));
    }
  }

  previewTemplate(): boolean {
    this.touched = { subject: true, useCase: true, status: true, body: true };

    if (!this.validateForm()) {
      toast.error("Please fix validation errors before previewing");
      logger.warn("Cannot preview email template: validation failed", { errors: this.errors });
      return false;
    }

    runInAction(() => (this.isPreviewOpen = true));
    logger.info("Email template preview opened", {
      subject: this.subject,
      useCase: this.useCase,
      status: this.status,
    });

    return true;
  }

  closePreview() {
    runInAction(() => (this.isPreviewOpen = false));
    logger.info("Email template preview closed");
  }
}
