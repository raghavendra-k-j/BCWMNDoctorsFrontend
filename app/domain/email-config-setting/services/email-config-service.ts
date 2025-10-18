import type { EmailConfig } from "../models/email-config-model";

const API_BASE = "/api/email-config";

async function parseJsonOrText(response: Response): Promise<any> {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch (err) {
    return { __text: text };
  }
}

function shortText(t: string | undefined, max = 200) {
  if (!t) return "";
  return t.length > max ? `${t.slice(0, max)}...` : t;
}

export class EmailConfigService {
  static async getConfig(): Promise<EmailConfig> {
    const res = await fetch(`${API_BASE}`);
    if (!res.ok) {
      const parsed = await parseJsonOrText(res);
      const message = parsed?.message || parsed?.error || parsed?.__text;
      throw new Error(
        message
          ? `Failed to fetch email configuration: ${shortText(message)}`
          : `Failed to fetch email configuration (status ${res.status})`
      );
    }

    const parsed = await parseJsonOrText(res);
    if (parsed && parsed.__text) {
      // server didn't return JSON
      throw new Error(
        `Invalid JSON response from server: ${shortText(parsed.__text)}`
      );
    }

    return parsed as EmailConfig;
  }

  static async testConfig(config: EmailConfig): Promise<void> {
    const res = await fetch(`${API_BASE}/test`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    if (!res.ok) {
      const parsed = await parseJsonOrText(res);
      const message = parsed?.message || parsed?.error || parsed?.__text;
      throw new Error(
        message
          ? `Failed to test email configuration: ${shortText(message)}`
          : `Failed to test email configuration (status ${res.status})`
      );
    }
  }

  static async saveConfig(config: EmailConfig): Promise<void> {
    const res = await fetch(`${API_BASE}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(config),
    });
    if (!res.ok) {
      const parsed = await parseJsonOrText(res);
      const message = parsed?.message || parsed?.error || parsed?.__text;
      throw new Error(
        message
          ? `Failed to save email configuration: ${shortText(message)}`
          : `Failed to save email configuration (status ${res.status})`
      );
    }
  }
}