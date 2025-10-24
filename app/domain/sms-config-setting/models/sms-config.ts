// domain/sms/models/sms-config.ts

export interface SMSConfig {
  provider: string;
  apiKey: string;
  senderId: string;
  phoneNumber: string;
}

export const initialSMSConfig: SMSConfig = {
  provider: '',
  apiKey: '',
  senderId: '',
  phoneNumber: '',
};
