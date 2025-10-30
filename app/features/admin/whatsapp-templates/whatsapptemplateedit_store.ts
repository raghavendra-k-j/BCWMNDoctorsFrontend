import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { WhatsappTemplateService } from "@/domain/whatsapp/services/whatsapp-message-service";
import type { WhatsappTemplate } from "@/domain/whatsapp/models/whatsapp-message";

interface FormErrors {
  useCase?: string;
  status?: string;
  message?: string;
}

export class WhatsappTemplateEditStore {
  id: string | null = null;
  formData: Partial<WhatsappTemplate> = {
    useCase: undefined,
    status: undefined,
    message: "",
    customVariables: "",
  };

  errors: FormErrors = {};
  isLoading = false;
  isSaving = false;
  isPreviewOpen = false;
  touched = {
    useCase: false,
    status: false,
    message: false,
  };

  service = new WhatsappTemplateService();

  constructor(id: string | null) {
    makeAutoObservable(this);
    this.id = id;
  }

  setField(name: keyof typeof this.formData, value: any) {
    this.formData[name] = value;

    if (this.touched[name as keyof typeof this.touched]) {
      this.errors[name as keyof FormErrors] = this.validateField(name, value);
    }

    logger.info("WhatsApp edit field updated", { field: name, value });
  }

  setTouched(name: keyof typeof this.touched) {
    this.touched[name] = true;
    const value = this.formData[name];
    this.errors[name as keyof FormErrors] = this.validateField(name, value);
  }

  validateField(name: keyof typeof this.formData, value: any): string {
    switch (name) {
      case "useCase":
        return !value ? "Use case is required" : "";
      case "status":
        return !value ? "Status is required" : "";
      case "message":
        if (!value?.trim()) return "Message is required";
        if (value.trim().length < 3)
          return "Message must be at least 3 characters";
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
    const isValid = !Object.values(newErrors).some((e) => e);

    if (!isValid) {
      logger.warn("WhatsApp edit form validation failed", { errors: newErrors });
    }

    return isValid;
  }

  async loadTemplate() {
    if (!this.id) return;
    runInAction(() => {
      this.isLoading = true;
    });

    try {
      const data = await this.service.getWhatsappTemplate(this.id);
      runInAction(() => {
        this.formData = {
          useCase: data.useCase,
          status: data.status,
          message: data.message,
          customVariables: data.customVariables,
        };
      });
      logger.info("Loaded WhatsApp template successfully", { id: this.id });
    } catch (error) {
      const appError = AppError.fromAny(error);
      toast.error("Failed to load WhatsApp template");
      logger.error("Failed to load WhatsApp template", appError);
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }

  async handleSubmit(onSuccess: () => void) {
    if (!this.id) return;

    runInAction(() => {
      this.touched = { useCase: true, status: true, message: true };
    });

    if (!this.validateForm()) {
      toast.error("Please fix validation errors before saving");
      return;
    }

    runInAction(() => {
      this.isSaving = true;
    });

    try {
      logger.info("Updating WhatsApp template", { id: this.id, data: this.formData });
      await this.service.updateWhatsappTemplate(this.id, this.formData as WhatsappTemplate);

      toast.success("WhatsApp template updated successfully");
      logger.info("WhatsApp template updated successfully", { id: this.id });
      onSuccess();
    } catch (error) {
      const appError = AppError.fromAny(error);
      logger.error("Failed to update WhatsApp template", appError);
      toast.error(appError.message || "Failed to update WhatsApp template");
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
    logger.info("Preview toggled", { isPreviewOpen: newState });
  }

  async fetchUseCases() {
    return this.service.fetchUseCases();
  }

  async fetchStatuses() {
    return this.service.fetchStatuses();
  }
}
