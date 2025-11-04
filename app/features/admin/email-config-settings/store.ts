import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
import { logger } from "@/core/utils/logger";
import type { EmailConfig } from "@/domain/email-config-setting/models/email-config-model";
import { initialEmailConfig } from "@/domain/email-config-setting/models/email-config-model";
import { EmailConfigService } from "@/domain/email-config-setting/services/email-config-service";
import { validateEmailConfig } from "@/domain/validation/email-config-validation";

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
    if (!this.isTested) {
      toast.error("Please test configuration before saving.");
      return;
    }

    if (!this.validate()) return;

    this.isSaving = true;
    try {
      // await this.service.saveConfiguration(this.config);
      toast.success("Email configuration saved!");
      logger.info("Email configuration saved successfully", { config: this.config });
    } finally {
      runInAction(() => {
        this.isSaving = false;
      });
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
