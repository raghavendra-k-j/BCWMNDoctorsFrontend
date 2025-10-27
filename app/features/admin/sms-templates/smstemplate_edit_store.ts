// features/admin/sms-templates/smstemplateedit_store.ts
import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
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
    this.isLoading = true;
    try {
      const data = await getSmsTemplate(this.id);
      runInAction(() => {
        this.useCase = data.useCase || "";
        this.status = data.status || "";
        this.message = data.message || "";
        this.variables = data.variables || "";
      });
    } catch {
      toast.error("Failed to load SMS template");
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }

  setField(name: string, value: string) {
    (this as any)[name] = value;
  }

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
    if (!this.id) return false;
    if (!this.validateForm()) {
      toast.error("Please fix validation errors before submitting");
      return false;
    }

    this.isSaving = true;
    try {
      const payload: SmsTemplate = {
        useCase: this.useCase,
        status: this.status,
        message: this.message,
        variables: this.variables,
      };
      await updateSmsTemplate(this.id, payload);
      toast.success("SMS template updated successfully");
      return true;
    } catch {
      toast.error("Failed to update SMS template");
      return false;
    } finally {
      runInAction(() => {
        this.isSaving = false;
      });
    }
  }

  togglePreview(open: boolean) {
    this.isPreviewOpen = open;
  }
}
