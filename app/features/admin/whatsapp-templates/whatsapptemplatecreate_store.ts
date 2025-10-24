// features/admin/whatsapp-templates/whatsappcreate_store.ts
import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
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
  }

  blurField(name: string, value: string) {
    this.touched[name as keyof typeof this.touched] = true;
    this.errors[name] = this.validateField(name, value);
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
    runInAction(() => (this.errors = newErrors));
    return !Object.values(newErrors).some((e) => e);
  }

  async save(): Promise<boolean> {
    this.touched = { useCase: true, status: true, message: true };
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
      await createWhatsappTemplate(payload);
      toast.success("WhatsApp message template created");
      return true;
    } catch (err: any) {
      toast.error(err.message || "Failed to create template");
      return false;
    } finally {
      runInAction(() => (this.isLoading = false));
    }
  }

  previewTemplate(): boolean {
    this.touched = { useCase: true, status: true, message: true };
    if (!this.validateForm()) {
      toast.error("Please fix validation errors before previewing");
      return false;
    }
    this.isPreviewOpen = true;
    return true;
  }

  closePreview() {
    this.isPreviewOpen = false;
  }
}
