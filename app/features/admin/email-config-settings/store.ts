import { makeAutoObservable, runInAction } from "mobx";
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
    this.loading = true;
    this.lastError = null;
    try {
      const cfg = await EmailConfigService.getConfig();
      runInAction(() => {
        this.config = cfg;
      });
    } catch (err: any) {
      runInAction(() => {
        this.lastError = err?.message || String(err);
      });
    } finally {
      runInAction(() => (this.loading = false));
    }
  }

  async testConfig(): Promise<boolean> {
    if (!this.validate()) return false;

    this.isTesting = true;
    this.lastError = null;
    try {
      await EmailConfigService.testConfig(this.config);
      runInAction(() => {
        this.isTested = true;
      });
      return true;
    } catch (err: any) {
      runInAction(() => {
        this.lastError = err?.message || String(err);
        this.isTested = false;
      });
      return false;
    } finally {
      runInAction(() => (this.isTesting = false));
    }
  }

  async saveConfig(): Promise<boolean> {
    if (!this.isTested) {
      this.lastError = "Please test the configuration before saving.";
      return false;
    }

    if (!this.validate()) return false;

    this.isSaving = true;
    this.lastError = null;
    try {
      await EmailConfigService.saveConfig(this.config);
      return true;
    } catch (err: any) {
      runInAction(() => {
        this.lastError = err?.message || String(err);
      });
      return false;
    } finally {
      runInAction(() => (this.isSaving = false));
    }
  }
}

export default EmailConfigStore;
