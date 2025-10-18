// src/domain/email-config-setting/services/email-config-service.ts
import type { EmailConfig } from "../models/email-config-model";

const API_BASE = "/api/email-config";

export class EmailConfigService {
  /**
   * Fetch saved email configuration
   */
  static async getConfig(): Promise<EmailConfig> {
    const res = await fetch(`${API_BASE}`);

    if (!res.ok) {
      throw new Error("Failed to fetch email configuration");
    }

    // ✅ Read response only once and safely parse JSON
    const text = await res.text();

    try {
      return JSON.parse(text);
    } catch {
      console.error("❌ Unexpected response (expected JSON):", text);
      throw new Error(
        "Server returned invalid JSON — check backend or proxy configuration."
      );
    }
  }

  /**
   * Test configuration (send test email)
   */
  static async testConfig(config: EmailConfig): Promise<void> {
    const res = await fetch(`${API_BASE}/test`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });

    if (!res.ok) {
      const text = await res.text();
      try {
        const errObj = JSON.parse(text);
        throw new Error(errObj?.message || "Failed to test email configuration");
      } catch {
        console.error("❌ Invalid response from /test:", text);
        throw new Error("Failed to test email configuration (invalid response)");
      }
    }
  }

  /**
   * Save configuration to backend
   */
  static async saveConfig(config: EmailConfig): Promise<void> {
    const res = await fetch(`${API_BASE}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });

    if (!res.ok) {
      const text = await res.text();
      try {
        const errObj = JSON.parse(text);
        throw new Error(errObj?.message || "Failed to save email configuration");
      } catch {
        console.error("❌ Invalid response from save:", text);
        throw new Error("Failed to save email configuration (invalid response)");
      }
    }
  }
}
