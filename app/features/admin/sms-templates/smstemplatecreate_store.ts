// features/admin/sms-templates/store.ts
import { makeAutoObservable } from "mobx";
import { toast } from "sonner";
import { createSmsTemplate } from "@/domain/sms/services/sms-create-edit-service";

interface FormErrors {
  useCase?: string;
  status?: string;
  message?: string;
}

export class SmsTemplateStore {
  formData = {
    useCase: "",
    status: "",
    message: "",
    variables: "",
  };

  errors: FormErrors = {};
  isLoading = false;
  isPreviewOpen = false;
  touched = {
    useCase: false,
    status: false,
    message: false,
  };

  constructor() {
    makeAutoObservable(this);
  }

  setField(name: string, value: string) {
    (this.formData as any)[name] = value;
    if ((this.touched as any)[name]) {
      this.errors[name as keyof FormErrors] = this.validateField(name, value);
    }
  }

  setTouched(name: string) {
    this.touched[name as keyof typeof this.touched] = true;
    this.errors[name as keyof FormErrors] = this.validateField(name, (this.formData as any)[name]);
  }

  validateField(name: string, value: string): string {
    switch (name) {
      case "useCase":
        return !value ? "Use case is required" : "";
      case "status":
        return !value ? "Status is required" : "";
      case "message":
        if (!value.trim()) return "Message is required";
        if (value.trim().length < 3) return "Message must be at least 3 characters";
        return "";
      default:
        return "";
    }
  }

  validateForm(): boolean {
    const newErrors: FormErrors = {
      useCase: this.validateField("useCase", this.formData.useCase),
      status: this.validateField("status", this.formData.status),
      message: this.validateField("message", this.formData.message),
    };
    this.errors = newErrors;
    return !Object.values(newErrors).some((e) => e);
  }

  async handleSubmit(onSuccess: () => void) {
    this.touched = { useCase: true, status: true, message: true };
    if (!this.validateForm()) {
      toast.error("Please fix validation errors before submitting");
      return;
    }

    this.isLoading = true;
    try {
      await createSmsTemplate(this.formData);
      toast.success("SMS message template created");
      onSuccess();
    } catch (err: any) {
      toast.error(err.message || "Failed to create template");
    } finally {
      this.isLoading = false;
    }
  }

  togglePreview(open?: boolean) {
    if (open !== undefined) {
      this.isPreviewOpen = open;
    } else {
      this.isPreviewOpen = !this.isPreviewOpen;
    }
  }
}
