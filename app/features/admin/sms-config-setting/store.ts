// app/features/admin/sms-config-settings/store.ts

import { makeAutoObservable } from 'mobx';
import { toast } from 'sonner';
import type { SMSConfig } from '@/domain/sms-config-setting/models/sms-config';
import { initialSMSConfig } from '@/domain/sms-config-setting/models/sms-config';
import { SMSConfigService } from '@/domain/sms-config-setting/services/sms-config-service';

export class SMSConfigurationStore {
  config: SMSConfig = { ...initialSMSConfig };
  errors: Partial<Record<keyof SMSConfig, string>> = {};
  isTested = false;
  isTesting = false;
  isSaving = false;

  private service = new SMSConfigService();

  constructor() {
    makeAutoObservable(this);
  }

  setConfig = (field: keyof SMSConfig, value: string) => {
    this.config[field] = value;

    if (this.errors[field]) delete this.errors[field];
    this.isTested = false;
  };

  validate = (): boolean => {
    const newErrors: Partial<Record<keyof SMSConfig, string>> = {};

    if (!this.config.provider) newErrors.provider = 'Provider is required.';
    if (!this.config.apiKey) newErrors.apiKey = 'API Key is required.';
    if (!this.config.senderId) newErrors.senderId = 'Sender ID is required.';
    if (!this.config.phoneNumber || !/^\+\d{10,15}$/.test(this.config.phoneNumber)) {
      newErrors.phoneNumber = 'Valid phone number required (e.g., +1234567890)';
    }

    this.errors = newErrors;
    return Object.keys(newErrors).length === 0;
  };

  testConfiguration = async () => {
    if (!this.validate()) return;

    this.isTesting = true;
    try {
      await this.service.testConfiguration(this.config);
      toast.success('SMS test sent successfully!');
      this.isTested = true;
    } catch {
      toast.error('Failed to test SMS configuration.');
    } finally {
      this.isTesting = false;
    }
  };

  saveSettings = async () => {
    if (!this.isTested) {
      toast.error('Please test the configuration before saving.');
      return;
    }

    if (!this.validate()) return;

    this.isSaving = true;
    try {
      await this.service.saveConfiguration(this.config);
      toast.success('SMS Configuration saved!');
    } catch {
      toast.error('Failed to save SMS configuration.');
    } finally {
      this.isSaving = false;
    }
  };

  reset = () => {
    this.config = { ...initialSMSConfig };
    this.errors = {};
    this.isTested = false;
    this.isTesting = false;
    this.isSaving = false;
  };
}
