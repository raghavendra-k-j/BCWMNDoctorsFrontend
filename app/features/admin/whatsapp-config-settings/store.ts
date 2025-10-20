// app/features/admin/whatsapp-config-settings/store.ts

import { makeAutoObservable } from 'mobx';
import { toast } from 'sonner';
import type { WhatsAppConfig } from '@/domain/whatsapp-config-setting/models/whatsapp-config';
import { initialWhatsAppConfig } from '@/domain/whatsapp-config-setting/models/whatsapp-config';

import { WhatsAppConfigService } from '@/domain/whatsapp-config-setting/services/whatsapp-config-service';

export class WhatsAppConfigurationStore {
  config: WhatsAppConfig = { ...initialWhatsAppConfig };
  errors: Partial<Record<keyof WhatsAppConfig, string>> = {};
  isTested = false;
  isTesting = false;
  isSaving = false;

  private service = new WhatsAppConfigService();

  constructor() {
    makeAutoObservable(this);
  }

  setConfig = (field: keyof WhatsAppConfig, value: string) => {
    this.config[field] = value;

    if (this.errors[field]) delete this.errors[field];

    this.isTested = false;
  };

  validate = (): boolean => {
    const newErrors: Partial<Record<keyof WhatsAppConfig, string>> = {};

    if (!this.config.provider) newErrors.provider = 'Provider is required.';
    if (!this.config.apiToken) newErrors.apiToken = 'API Token is required.';
    if (!this.config.senderNumber || !/^\+\d{10,15}$/.test(this.config.senderNumber)) {
      newErrors.senderNumber = 'Valid sender number required.';
    }
    if (!this.config.testRecipientNumber || !/^\+\d{10,15}$/.test(this.config.testRecipientNumber)) {
      newErrors.testRecipientNumber = 'Valid test recipient number required.';
    }

    this.errors = newErrors;
    return Object.keys(newErrors).length === 0;
  };

  testConfiguration = async () => {
    if (!this.validate()) return;

    this.isTesting = true;
    try {
      await this.service.testConfiguration(this.config);
      toast.success('WhatsApp test message sent!');
      this.isTested = true;
    } catch {
      toast.error('Failed to test WhatsApp configuration.');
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
      toast.success('WhatsApp Configuration saved!');
    } catch {
      toast.error('Failed to save WhatsApp configuration.');
    } finally {
      this.isSaving = false;
    }
  };

  reset = () => {
    this.config = { ...initialWhatsAppConfig };
    this.errors = {};
    this.isTested = false;
    this.isTesting = false;
    this.isSaving = false;
  };
}
