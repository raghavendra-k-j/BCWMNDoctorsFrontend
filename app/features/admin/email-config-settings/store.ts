// src/app/features/admin/email-config-settings/store.ts

import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import type { EmailConfig } from "@/domain/email-config-setting/models/email-config-model";
import { EmailConfigService } from "@/domain/email-config-setting/services/email-config-service";

export class EmailConfigStore {
  config: EmailConfig = {
    host: "",
    port: "587",
    email: "",
    username: "",
    password: "",
    encryption: "TLS",
  };

  errors: Partial<Record<keyof EmailConfig, string>> = {};
  isTested = false;
  isTesting = false;
  isSaving = false;
  loading = false;
  lastError: string | null = null;
  hasLoadedInitialConfig = false; // Track if we've attempted to load config

  constructor() {
    makeAutoObservable(this);
  }

  setField(field: keyof EmailConfig, value: string) {
    this.config = { ...this.config, [field]: value } as EmailConfig;

    if (this.errors[field]) {
      const updated = { ...this.errors };
      delete updated[field];
      this.errors = updated;
    }

    // Reset "tested" flag when a field changes
    if (field !== "password") this.isTested = false;
  }

  validate(): boolean {
    const data = {
      ...this.config,
      host: this.config.host.trim(),
      port: this.config.port.trim(),
      email: this.config.email.trim(),
      username: this.config.username.trim(),
    };

    const newErrors: Partial<Record<keyof EmailConfig, string>> = {};

    const hostnameRegex = /^[a-zA-Z0-9.-]+$/;
    if (!data.host) {
      newErrors.host = "SMTP host is required.";
    } else if (!hostnameRegex.test(data.host)) {
      newErrors.host = "Invalid hostname format.";
    }

    const portNumber = Number(data.port);
    if (!data.port || isNaN(portNumber) || portNumber < 1 || portNumber > 65535) {
      newErrors.port = "Enter a valid port between 1 and 65535.";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!data.email || !emailRegex.test(data.email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!data.username) newErrors.username = "SMTP username is required.";

    if (!this.config.password) {
      newErrors.password = "SMTP password is required.";
    } else if (this.config.password.length < 6) {
      newErrors.password = "Password should be at least 6 characters.";
    }

    this.errors = newErrors;
    return Object.keys(newErrors).length === 0;
  }

  async loadConfig() {
    // Only load if we haven't attempted to load before
    if (this.hasLoadedInitialConfig) {
      return;
    }

    runInAction(() => {
      this.loading = true;
      this.lastError = null;
    });

    try {
      const cfg = await EmailConfigService.getConfig();
      runInAction(() => {
        this.config = cfg;
        this.hasLoadedInitialConfig = true;
      });
      logger.info("Email configuration loaded successfully", { config: cfg });
    } catch (error) {
      const appError = AppError.fromAny(error);
      runInAction(() => {
        this.lastError = appError.message;
        this.hasLoadedInitialConfig = true; // Still mark as attempted even if failed
      });
      logger.error("Failed to load email configuration", appError);
      // Don't show toast error - it's normal if no config exists yet
    } finally {
      runInAction(() => {
        this.loading = false;
      });
    }
  }

  async testConfig(): Promise<boolean> {
    if (!this.validate()) return false;

    runInAction(() => {
      this.isTesting = true;
      this.lastError = null;
    });

    try {
      await EmailConfigService.testConfig(this.config);
      runInAction(() => {
        this.isTested = true;
      });
      toast.success("Test email sent successfully!");
      logger.info("Email configuration tested successfully", { config: this.config });
      return true;
    } catch (error) {
      const appError = AppError.fromAny(error);
      runInAction(() => {
        this.lastError = appError.message;
        this.isTested = false;
      });
      toast.error("Failed to test email configuration.");
      logger.error("Error testing email configuration", appError);
      return false;
    } finally {
      runInAction(() => {
        this.isTesting = false;
      });
    }
  }

  async saveConfig(): Promise<boolean> {
    if (!this.isTested) {
      const msg = "Please test the configuration before saving.";
      this.lastError = msg;
      toast.error(msg);
      return false;
    }

    if (!this.validate()) return false;

    runInAction(() => {
      this.isSaving = true;
      this.lastError = null;
    });

    try {
      await EmailConfigService.saveConfig(this.config);
      toast.success("Email configuration saved!");
      logger.info("Email configuration saved successfully", { config: this.config });
      return true;
    } catch (error) {
      const appError = AppError.fromAny(error);
      runInAction(() => {
        this.lastError = appError.message;
      });
      toast.error("Failed to save email configuration.");
      logger.error("Error saving email configuration", appError);
      return false;
    } finally {
      runInAction(() => {
        this.isSaving = false;
      });
    }
  }

  reset() {
    runInAction(() => {
      this.config = {
        host: "",
        port: "587",
        email: "",
        username: "",
        password: "",
        encryption: "TLS",
      };
      this.errors = {};
      this.isTested = false;
      this.isTesting = false;
      this.isSaving = false;
      this.loading = false;
      this.lastError = null;
      this.hasLoadedInitialConfig = false; // Reset this too
    });
    logger.info("Email configuration store reset to initial state");
  }
}

export default EmailConfigStore;