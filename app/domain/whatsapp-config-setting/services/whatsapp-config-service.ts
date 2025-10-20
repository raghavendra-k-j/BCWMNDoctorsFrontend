// domain/whatsapp/services/whatsapp-config-service.ts

import type { WhatsAppConfig } from '../models/whatsapp-config';

export class WhatsAppConfigService {
  async testConfiguration(config: WhatsAppConfig): Promise<void> {
    // ✅ Here you would call your backend API to test WhatsApp configuration
    // Example: await apiClient.post('/whatsapp/test', config);
    await new Promise((res) => setTimeout(res, 1500));
  }

  async saveConfiguration(config: WhatsAppConfig): Promise<void> {
    // ✅ Here you would call your backend API to save WhatsApp configuration
    // Example: await apiClient.post('/whatsapp/save', config);
    await new Promise((res) => setTimeout(res, 1000));
  }
}
