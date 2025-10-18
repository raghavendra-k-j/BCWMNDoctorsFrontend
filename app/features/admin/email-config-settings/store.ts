import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
import type { EmailConfig, EncryptionType } from "@/domain/email-config-setting/models/email-config-model";
import { EmailConfigService } from "@/domain/email-config-setting/services/email-config-service";

const initialConfig: EmailConfig = {
  host: "",
  port: "587",
  email: "",
  username: "",
  password: "",
  encryption: "TLS",
};

export class EmailConfigStore {
  config: EmailConfig = initialConfig;
  errors: Partial<Record<keyof EmailConfig, string>> = {};
  isTested = false;
  isTesting = false;
  isSaving = false;

  constructor() {
    makeAutoObservable(this);
    this.fetchConfig();
  }

  async fetchConfig() {
    try {
      const data = await EmailConfigService.getConfig();
      runInAction(() => {
        this.config = data;
        this.isTested = false;
      });
    } catch (err: any) {
      toast.error(err.message || "Failed to load email configuration");
    }
  }

  handleChange(field: keyof EmailConfig, value: string) {
    this.config = { ...this.config, [field]: value };
    if (this.errors[field]) delete this.errors[field];
    if (field !== "password") this.isTested = false;
  }

  private validateEmailConfig(data: EmailConfig): Partial<Record<keyof EmailConfig, string>> {
    const trimmed = {
      ...data,
      host: data.host.trim(),
      port: data.port.trim(),
      email: data.email.trim(),
      username: data.username.trim(),
    };

    const newErrors: Partial<Record<keyof EmailConfig, string>> = {};
    const hostnameRegex = /^[a-zA-Z0-9.-]+$/;
    if (!trimmed.host) newErrors.host = "SMTP host is required.";
    else if (!hostnameRegex.test(trimmed.host)) newErrors.host = "Invalid hostname format.";

    const portNum = Number(trimmed.port);
    if (!trimmed.port || isNaN(portNum) || portNum < 1 || portNum > 65535)
      newErrors.port = "Enter a valid port between 1 and 65535.";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmed.email || !emailRegex.test(trimmed.email)) newErrors.email = "Enter a valid email address.";

    if (!trimmed.username) newErrors.username = "SMTP username is required.";

    if (!data.password) newErrors.password = "SMTP password is required.";
    else if (data.password.length < 6) newErrors.password = "Password should be at least 6 characters.";

    return newErrors;
  }

  validateForm(): boolean {
    const validationErrors = this.validateEmailConfig(this.config);
    this.errors = validationErrors;
    return Object.keys(validationErrors).length === 0;
  }

  async testConfiguration() {
    if (!this.validateForm()) return;
    this.isTesting = true;

    try {
      await EmailConfigService.testConfig(this.config);
      runInAction(() => {
        toast.success("Test email sent successfully!");
        this.isTested = true;
      });
    } catch (error: any) {
      toast.error(error?.message || "Failed to test configuration.");
      runInAction(() => (this.isTested = false));
    } finally {
      runInAction(() => (this.isTesting = false));
    }
  }

  async saveConfiguration() {
    if (!this.isTested) {
      toast.error("Please test the configuration before saving.");
      return;
    }

    if (!this.validateForm()) return;

    this.isSaving = true;
    try {
      await EmailConfigService.saveConfig(this.config);
      toast.success("Configuration saved successfully!");
    } catch (error: any) {
      toast.error(error?.message || "Failed to save configuration.");
    } finally {
      runInAction(() => (this.isSaving = false));
    }
  }

  get portWarning(): string | null {
    const { encryption, port } = this.config;
    if (encryption === "SSL" && port !== "465") return "SSL typically uses port 465.";
    if (encryption === "TLS" && port !== "587") return "TLS typically uses port 587.";
    if (encryption === "None" && port === "465") return "Port 465 usually requires SSL encryption.";
    return null;
  }
}