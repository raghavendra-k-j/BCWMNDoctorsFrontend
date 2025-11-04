import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { SmsTemplateService } from "@/domain/sms/services/sms-template-service";
import type { SmsTemplate } from "@/domain/sms/models/sms-template";
import {
  validateSmsTemplateField,
  validateSmsTemplateForm,
  isSmsTemplateFormValid,
  type SmsTemplateErrors,
} from "@/domain/validation/sms-template-validation";

export class SmsTemplateEditStore {
  id: string | null = null;
  formData: Partial<SmsTemplate> = {
    useCase: undefined,
    status: undefined,
    message: "",
    variables: "",
  };

  errors: SmsTemplateErrors = {};
  isLoading = false;
  isSaving = false;
  isPreviewOpen = false;
  touched = {
    useCase: false,
    status: false,
    message: false,
  };

  service = new SmsTemplateService();

  constructor(id: string | null) {
    makeAutoObservable(this);
    this.id = id;
  }

  setField(name: keyof typeof this.formData, value: any) {
    this.formData[name] = value;
    if (this.touched[name as keyof typeof this.touched]) {
      this.errors[name as keyof SmsTemplateErrors] = validateSmsTemplateField(
        name as keyof SmsTemplate,
        value
      );
    }
  }

  setTouched(name: keyof typeof this.touched) {
    this.touched[name] = true;
    const value = this.formData[name];
    this.errors[name as keyof SmsTemplateErrors] = validateSmsTemplateField(
      name as keyof SmsTemplate,
      value
    );
  }

  validateForm(): boolean {
    this.errors = validateSmsTemplateForm(this.formData);
    const valid = isSmsTemplateFormValid(this.errors);
    if (!valid) logger.warn("Edit form validation failed", { errors: this.errors });
    return valid;
  }

  async loadTemplate() {
    if (!this.id) return;
    runInAction(() => (this.isLoading = true));
    try {
      const data = await this.service.getSmsTemplate(this.id);
      runInAction(() => {
        this.formData = {
          useCase: data.useCase,
          status: data.status,
          message: data.message,
          variables: data.variables,
        };
      });
      logger.info("Loaded SMS template successfully", { id: this.id });
    } catch (error) {
      const appError = AppError.fromAny(error);
      toast.error("Failed to load SMS template");
      logger.error("Failed to load SMS template", appError);
    } finally {
      runInAction(() => (this.isLoading = false));
    }
  }

  async handleSubmit(onSuccess: () => void) {
    if (!this.id) return;
    runInAction(() => (this.touched = { useCase: true, status: true, message: true }));

    if (!this.validateForm()) {
      toast.error("Please fix validation errors before saving");
      return;
    }

    runInAction(() => (this.isSaving = true));
    try {
      await this.service.updateSmsTemplate(this.id, this.formData as SmsTemplate);
      toast.success("SMS template updated successfully");
      onSuccess();
    } catch (error) {
      const appError = AppError.fromAny(error);
      logger.error("Failed to update SMS template", appError);
      toast.error(appError.message || "Failed to update SMS template");
    } finally {
      runInAction(() => (this.isSaving = false));
    }
  }

  togglePreview(open?: boolean) {
    const newState = open !== undefined ? open : !this.isPreviewOpen;
    runInAction(() => {
      this.isPreviewOpen = newState;
    });
  }

  async fetchUseCases() {
    return this.service.fetchUseCases();
  }

  async fetchStatuses() {
    return this.service.fetchStatuses();
  }
}
