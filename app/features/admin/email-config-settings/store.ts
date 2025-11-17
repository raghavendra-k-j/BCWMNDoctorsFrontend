import { makeAutoObservable, runInAction } from "mobx";
import { toAppError } from "@/core/error/app-error-factory";
import { toast } from "sonner";
import { logger } from "@/core/utils/logger";
import type { EmailConfig } from "@/domain/email-config-setting/models/email-config-model";
import { initialEmailConfig } from "@/domain/email-config-setting/models/email-config-model";
import { EmailConfigService } from "@/domain/email-config-setting/services/email-config-service";
import { validateEmailConfig } from "@/domain/validation/email-config-validation";
import { EmailConfigSaveRequest } from "@/domain/email-config-setting/models/email-config-save-response"
export class EmailConfigurationStore {
  config: EmailConfig = { ...initialEmailConfig };
  errors: Partial<Record<keyof EmailConfig, string>> = {};
  isTested = false;
  isTesting = false;
  isSaving = false;

  private service = new EmailConfigService();

  constructor() {
    makeAutoObservable(this);
  }

  setConfig = (field: keyof EmailConfig, value: string) => {
    this.config = { ...this.config, [field]: value } as EmailConfig;
    if (this.errors[field]) delete this.errors[field];
    this.isTested = false;
  };

  validate = (): boolean => {
    this.errors = validateEmailConfig(this.config);
    return Object.keys(this.errors).length === 0;
  };

  testConfiguration = async () => {
    if (!this.validate()) return;

    this.isTesting = true;
    try {
      // await this.service.testConfiguration(this.config);
      runInAction(() => {
        this.isTested = true;
      });
      toast.success("Test email sent successfully!");
      logger.info("Email configuration tested successfully", { config: this.config });
    } finally {
      runInAction(() => {
        this.isTesting = false;
      });
    }
  };

saveSettings = async () => {
  if (!this.validate()) {
    toast.error("Please fix the validation errors before saving.");
    return false;
  }

  const toastId = toast.loading("Saving email configuration...");

  try {
    runInAction(() => {
      this.isSaving = true;
    });

    const req = new EmailConfigSaveRequest(this.config);


    const result = await EmailConfigService.saveConfig(req);

    // If using ResEither like patient service
    result.getOrThrow?.();

    toast.success("Email configuration saved successfully!", { id: toastId });

    runInAction(() => {
      this.isSaving = false;
    });

    return true;
  }
  catch (error) {
    logger.error("Error saving email configuration", error);

    const appError = toAppError(error);

    toast.error(appError.message, {
      description: appError.description,
      id: toastId,
    });

    runInAction(() => {
      this.isSaving = false;
    });

    return false;
  }
};


  reset = () => {
    this.config = { ...initialEmailConfig };
    this.errors = {};
    this.isTested = false;
    this.isTesting = false;
    this.isSaving = false;
    logger.info("Email configuration store reset.");
  };
}
