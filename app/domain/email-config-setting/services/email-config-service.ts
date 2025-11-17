// src/domain/email-config-setting/services/email-config-service.ts

import type { EmailConfig } from "../models/email-config-model";
import { emailConfigSaveEndpoint } from "@/features/shared/endpoints/email-notifications";
import { EmailConfigResponse } from "../models/email-config-save-response";
import { EmailConfigSaveRequest } from "../models/email-config-save-response"
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { parseApiError } from "@/infra/api/api-error-utils";


const API_BASE = "/api/email-config";

export class EmailConfigService {
  // /**
  //  * Fetch saved configuration
  //  */
  // static async getConfig(): Promise<EmailConfig> {
  //   const res = await fetch(`${API_BASE}`);

  //   if (!res.ok) throw new Error("Failed to fetch email configuration");

  //   const text = await res.text();

  //   try {
  //     return JSON.parse(text);
  //   } catch {
  //     console.error("Invalid JSON:", text);
  //     throw new Error("Server returned invalid JSON");
  //   }
  // }

  /**
   * Test configuration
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
        throw new Error(errObj?.message || "Failed to test config");
      } catch {
        console.error("Invalid response:", text);
        throw new Error("Failed to test email configuration");
      }
    }
  }

  /**
   * Save configuration
   */
  static async saveConfig(config: EmailConfig): Promise<ResEither<AppError, EmailConfigResponse>> {

    const reqBody = EmailConfigSaveRequest.fromConfig(config);

    try {
      const response = await api.client.post(emailConfigSaveEndpoint, reqBody);

      // ✅ return parsed response just like: PatientDetails.fromJson(response.data)
      const parsed = EmailConfigResponse.fromJson(response.data);

      return ResEither.data(parsed);
    } catch (error) {
      logger.error("Error saving email configuration:", error);
      const appError = parseApiError(error);
      return ResEither.error(appError);
    }
  }
}
