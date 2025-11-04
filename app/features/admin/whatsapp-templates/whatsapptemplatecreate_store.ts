import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import type { WhatsappTemplate } from "@/domain/whatsapp/models/whatsapp-message";
import { WhatsappTemplateService } from "@/domain/whatsapp/services/whatsapp-message-service";
import {
  validateWhatsappTemplateField,
  validateWhatsappTemplateForm,
  isWhatsappTemplateFormValid,
  type WhatsappTemplateErrors,
} from "@/domain/validation/whatsapp-template-validation";

export class WhatsappTemplateCreateStore {
  formData: Partial<WhatsappTemplate> = {
    useCase: undefined,
    status: undefined,
    message: "",
    customVariables: "",
  };

  errors: WhatsappTemplateErrors = {};
  touched = {
    useCase: false,
    status: false,
    message: false,
  };
  isLoading = false;
  isPreviewOpen = false;

  service = new WhatsappTemplateService();

  constructor() {
    makeAutoObservable(this);
  }

  setField(name: keyof typeof this.formData, value: any) {
    this.formData[name] = value;
    if (this.touched[name as keyof typeof this.touched]) {
      this.errors[name as keyof WhatsappTemplateErrors] =
        validateWhatsappTemplateField(name as keyof WhatsappTemplate, value);
    }
  }

  setTouched(name: keyof typeof this.touched) {
    this.touched[name] = true;
    const value = this.formData[name];
    this.errors[name as keyof WhatsappTemplateErrors] =
      validateWhatsappTemplateField(name as keyof WhatsappTemplate, value);
  }

  validateForm(): boolean {
    this.errors = validateWhatsappTemplateForm(this.formData);
    const valid = isWhatsappTemplateFormValid(this.errors);
    if (!valid)
      logger.warn("WhatsApp template form validation failed", {
        errors: this.errors,
      });
    return valid;
  }

  async handleSubmit(onSuccess: () => void) {
    runInAction(() => {
      this.touched = { useCase: true, status: true, message: true };
    });

    if (!this.validateForm()) {
      toast.error("Please fix validation errors before submitting");
      return;
    }

    if (this.formData.useCase) {
      const exists = await this.service.checkUseCaseExists(
        this.formData.useCase.value
      );
      if (exists) {
        runInAction(() => {
          this.errors.useCase = "A template with this use case already exists";
        });
        toast.error("A template with this use case already exists");
        return;
      }
    }

    runInAction(() => {
      this.isLoading = true;
    });

    try {
      logger.info("Creating WhatsApp template", { data: this.formData });
      await this.service.createWhatsappTemplate(
        this.formData as WhatsappTemplate
      );

      toast.success("WhatsApp message template created successfully");

      runInAction(() => {
        this.formData = {
          useCase: undefined,
          status: undefined,
          message: "",
          customVariables: "",
        };
        this.errors = {};
        this.touched = { useCase: false, status: false, message: false };
      });

      onSuccess();
    } catch (error) {
      const appError = AppError.fromAny(error);
      toast.error(appError.message || "Failed to create WhatsApp template");
      logger.error("Failed to create WhatsApp template", appError);
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }

  togglePreview(open?: boolean) {
    runInAction(() => {
      this.isPreviewOpen = open !== undefined ? open : !this.isPreviewOpen;
    });
  }

  async fetchUseCases() {
    return this.service.fetchUseCases();
  }

  async fetchStatuses() {
    return this.service.fetchStatuses();
  }
}
