// features/admin/whatsapp-templates/whatsappedit_store.ts
import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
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
    this.isLoading = true;
    try {
      const data = await getWhatsappTemplate(this.id);
      runInAction(() => {
        this.useCase = data.useCase || "";
        this.status = data.status || "";
        this.message = data.message || "";
        this.customVariables = data.customVariables || "";
      });
    } catch (err) {
      toast.error("Failed to load template");
    } finally {
      runInAction(() => (this.isLoading = false));
    }
  }

  /** Set field value directly */
  setField(name: string, value: string) {
    (this as any)[name] = value;
  }

  /** Validate an individual field */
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
    return !Object.values(newErrors).some((e) => e);
  }

  /** Field blur handler: revalidates a single field */
  blurField(name: string, value: string) {
    const error = this.validateField(name, value);
    runInAction(() => {
      if (error) {
        this.errors[name] = error;
      } else {
        delete this.errors[name];
      }
    });
  }

  /** Save template changes */
  async save(): Promise<boolean> {
    if (!this.id) return false;
    if (!this.validateForm()) {
      toast.error("Please fix validation errors before submitting");
      return false;
    }

    this.isLoading = true;
    try {
      const payload: WhatsappTemplate = {
        useCase: this.useCase,
        status: this.status,
        message: this.message,
        customVariables: this.customVariables,
      };
      await updateWhatsappTemplate(this.id, payload);
      toast.success("Template updated successfully");
      return true;
    } catch (err: any) {
      toast.error(err.message || "Failed to update template");
      return false;
    } finally {
      runInAction(() => (this.isLoading = false));
    }
  }

  /** Open preview modal (after validating form) */
  previewTemplate(): boolean {
    if (!this.validateForm()) {
      toast.error("Please fix validation errors before previewing");
      return false;
    }
    this.isPreviewOpen = true;
    return true;
  }

  /** Close preview modal */
  closePreview() {
    this.isPreviewOpen = false;
  }
}
