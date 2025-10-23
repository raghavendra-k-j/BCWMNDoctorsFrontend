import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";

export class EmailTemplateEditStore {
  id: string | null = null;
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
  isLoading = true;
  isSaving = false;
  isPreviewOpen = false;

  constructor(id: string | null) {
    makeAutoObservable(this);
    this.id = id;
    if (id) this.fetchTemplate();
  }

  async fetchTemplate() {
    try {
      const res = await fetch(`/api/email-templates/${this.id}`);
      if (!res.ok) throw new Error("Failed to fetch template");
      const data = await res.json();
      runInAction(() => {
        this.subject = data.subject || "";
        this.body = data.body || "";
        this.useCase = data.useCase || "";
        this.status = data.status || "";
        this.customVariables = data.customVariables || "";
        this.isLoading = false;
      });
    } catch (err: any) {
      runInAction(() => (this.isLoading = false));
      toast.error(err.message || "Failed to load template.");
    }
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
    return !Object.values(newErrors).some((e) => e);
  }

  async save(): Promise<boolean> {
    this.touched = { subject: true, useCase: true, status: true, body: true };
    if (!this.validateForm()) {
      toast.error("Please fix validation errors before submitting");
      return false;
    }

    this.isSaving = true;
    try {
      const response = await fetch(`/api/email-templates/${this.id}`, {
        method: "PUT",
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
        throw new Error(errorData.message || "Failed to update template");
      }

      toast.success("Email template updated successfully");
      return true;
    } catch (err: any) {
      toast.error(err.message || "Failed to update template");
      return false;
    } finally {
      runInAction(() => (this.isSaving = false));
    }
  }

  previewTemplate(): boolean {
    this.touched = { subject: true, useCase: true, status: true, body: true };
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
