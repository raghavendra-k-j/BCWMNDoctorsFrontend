// domain/email-config-setting/services/email-config-service.ts
import type{ EmailConfig } from "../models/email-config-model"; // Fixed import

const API_BASE = "/api/email-config";

export class EmailConfigService {
  static async getConfig(): Promise<EmailConfig> {
    const res = await fetch(`${API_BASE}`);
    if (!res.ok) throw new Error("Failed to fetch email configuration");
    return res.json();
  }

  static async testConfig(config: EmailConfig): Promise<void> {
    const res = await fetch(`${API_BASE}/test`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error?.message || "Failed to test email configuration");
    }
  }

  static async saveConfig(config: EmailConfig): Promise<void> {
    const res = await fetch(`${API_BASE}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    if (!res.ok) {
      const error = await res.json();
      throw new Error(error?.message || "Failed to save email configuration");
    }
  }
}