import { makeAutoObservable } from "mobx";
import { toast } from "sonner";
import { EmailTemplateUseCase } from "@/domain/common/models/email-template-use-case";
import { EmailTemplateStatus } from "@/domain/common/models/email-template-status";

export class EmailTemplateEditStore {
  id: string;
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

  constructor(id: string) {
    this.id = id;
    makeAutoObservable(this);
    this.fetchTemplate();
  }

  async fetchTemplate() {
    this.isLoading = true;
    try {
      const res = await fetch(`/api/email-templates/${this.id}`);
      if (!res.ok) throw new Error("Failed to fetch template");
      const data = await res.json();
      this.subject = data.subject || "";
      this.body = data.body || "";
      this.useCase = data.useCase || "";
      this.status = data.status || "";
      this.customVariables = data.customVariables || "";
    } catch (err) {
      console.error(err);
      toast.error("Failed to load template.");
    } finally {
      this.isLoading = false;
    }
  }

  setField(field: string, value: string) {
    (this as any)[field] = value;
  }

  blurField(field: string, value?: string) {
    this.touched[field] = true;
    if (value !== undefined) this.setField(field, value);
    this.validateField(field);
  }

  validateField(field: string) {
    const value = (this as any)[field];
    switch (field) {
      case "subject":
        this.errors.subject =
          !value.trim()
            ? "Subject is required"
            : value.trim().length < 5
            ? "Subject must be at least 5 characters"
            : value.trim().length > 200
            ? "Subject must be less than 200 characters"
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
            ? "Email body is required"
            : value.trim().length < 10
            ? "Email body must be at least 10 characters"
            : "";
        break;
    }
  }

  validateForm(): boolean {
    ["subject", "useCase", "status", "body"].forEach((f) => this.validateField(f));
    return !Object.values(this.errors).some((e) => e);
  }

  async save() {
    this.isSaving = true;
    try {
      if (!this.validateForm()) {
        toast.error("Please fix validation errors before saving");
        return false;
      }

      const res = await fetch(`/api/email-templates/${this.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: this.subject.trim(),
          body: this.body,
          useCase: this.useCase,
          status: this.status,
          customVariables: this.customVariables.trim(),
        }),
      });

      if (res.ok) {
        toast.success("Template updated successfully");
        return true;
      } else {
        const data = await res.json();
        toast.error(data.message || "Failed to save template");
        return false;
      }
    } catch (err) {
      console.error(err);
      toast.error("Unexpected error occurred");
      return false;
    } finally {
      this.isSaving = false;
    }
  }

  previewTemplate() {
    if (!this.validateForm()) {
      toast.error("Please fix validation errors before previewing");
      return;
    }
    this.isPreviewOpen = true;
  }

  closePreview() {
    this.isPreviewOpen = false;
  }
}
