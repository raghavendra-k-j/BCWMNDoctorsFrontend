// features/admin/email-templates/emailtemplateedit_store.ts
import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
import { EmailTemplateService } from "@/domain/email/services/createservice";
import type { EmailTemplate } from "@/domain/email/models/createmodel";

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

  /** load template from service (mocked) */
  async loadTemplate() {
    if (!this.id) return;
    this.isLoading = true;
    try {
      const data = await EmailTemplateService.getById(this.id);
      runInAction(() => {
        this.subject = data.subject || "";
        this.body = data.body || "";
        this.useCase = data.useCase || "";
        this.status = data.status || "";
        this.customVariables = data.customVariables || "";
      });
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to load template.");
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }

  setField(field: string, value: string) {
    (this as any)[field] = value;
    if (this.touched[field]) this.validateField(field);
  }

  blurField(field: string) {
    this.touched[field] = true;
    this.validateField(field);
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
    ["subject", "useCase", "status", "body"].forEach((f) =>
      this.validateField(f)
    );
    return !Object.values(this.errors).some(Boolean);
  }

  async save(): Promise<boolean> {
    if (!this.validateForm()) {
      toast.error("Please fix validation errors before saving");
      return false;
    }
    if (!this.id) {
      toast.error("Invalid template id");
      return false;
    }

    this.isSaving = true;
    try {
      await EmailTemplateService.update(this.id, {
        subject: this.subject,
        body: this.body,
        useCase: this.useCase,
        status: this.status,
        customVariables: this.customVariables,
      } as EmailTemplate);
      toast.success("Template updated successfully");
      return true;
    } catch (err) {
      console.error(err);
      toast.error("Failed to save template");
      return false;
    } finally {
      runInAction(() => {
        this.isSaving = false;
      });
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
