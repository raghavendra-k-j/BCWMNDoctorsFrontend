// domain/sms/services/sms-config-service.ts

import type { SMSConfig } from '../models/sms-config';

export class SMSConfigService {
  async testConfiguration(config: SMSConfig): Promise<void> {
    // ✅ Simulate or call backend API to test SMS configuration
    // Example: await apiClient.post('/sms/test', config);
    await new Promise((res) => setTimeout(res, 1500));
  }

  async saveConfiguration(config: SMSConfig): Promise<void> {
    // ✅ Simulate or call backend API to save SMS configuration
    // Example: await apiClient.post('/sms/save', config);
    await new Promise((res) => setTimeout(res, 1000));
  }
}
