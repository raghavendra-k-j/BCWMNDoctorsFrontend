import { makeAutoObservable } from 'mobx';
import { toast } from 'sonner';

export interface SMSConfig {
  provider: string;
  apiKey: string;
  senderId: string;
  phoneNumber: string;
}

const initialSMSConfig: SMSConfig = {
  provider: '',
  apiKey: '',
  senderId: '',
  phoneNumber: '',
};

export class SMSConfigurationStore {
  config: SMSConfig = initialSMSConfig;
  errors: Partial<Record<keyof SMSConfig, string>> = {};
  isTested = false;
  isTesting = false;
  isSaving = false;

  constructor() {
    makeAutoObservable(this);
  }

  setConfig = (field: keyof SMSConfig, value: string) => {
    this.config[field] = value;
    
    if (this.errors[field]) {
      delete this.errors[field];
    }
    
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
      await new Promise((res) => setTimeout(res, 1500));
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
      await new Promise((res) => setTimeout(res, 1000));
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