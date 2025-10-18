import { makeAutoObservable } from 'mobx';
import { toast } from 'sonner';

export interface WhatsAppConfig {
  provider: string;
  apiToken: string;
  senderNumber: string;
  testRecipientNumber: string;
}

const initialWhatsAppConfig: WhatsAppConfig = {
  provider: '',
  apiToken: '',
  senderNumber: '',
  testRecipientNumber: '',
};

export class WhatsAppConfigurationStore {
  config: WhatsAppConfig = initialWhatsAppConfig;
  errors: Partial<Record<keyof WhatsAppConfig, string>> = {};
  isTested = false;
  isTesting = false;
  isSaving = false;

  constructor() {
    makeAutoObservable(this);
  }

  setConfig = (field: keyof WhatsAppConfig, value: string) => {
    this.config[field] = value;
    
    if (this.errors[field]) {
      delete this.errors[field];
    }
    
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
      await new Promise((res) => setTimeout(res, 1500));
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
      await new Promise((res) => setTimeout(res, 1000));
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