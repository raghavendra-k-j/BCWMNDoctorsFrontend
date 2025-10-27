// app/features/admin/sms-config-settings/store.ts

import { makeAutoObservable, runInAction } from 'mobx';
import { toast } from 'sonner';
import { AppError } from '@/core/error/app-error';
import { logger } from '@/core/utils/logger';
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
      runInAction(() => {
        this.isTested = true;
      });
      toast.success('SMS test sent successfully!');
      logger.info('SMS configuration tested successfully', { config: this.config });
    } catch (error) {
      const appError = AppError.fromAny(error);
      toast.error('Failed to test SMS configuration.');
      logger.error('Error testing SMS configuration', appError);
    } finally {
      runInAction(() => {
        this.isTesting = false;
      });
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
      logger.info('SMS configuration saved successfully', { config: this.config });
    } catch (error) {
      const appError = AppError.fromAny(error);
      toast.error('Failed to save SMS configuration.');
      logger.error('Error saving SMS configuration', appError);
    } finally {
      runInAction(() => {
        this.isSaving = false;
      });
    }
  };

  reset = () => {
    this.config = { ...initialSMSConfig };
    this.errors = {};
    this.isTested = false;
    this.isTesting = false;
    this.isSaving = false;
    logger.info('SMS configuration store reset to initial state');
  };
}
