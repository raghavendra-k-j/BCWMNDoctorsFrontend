// domain/whatsapp/models/whatsapp-config.ts

export interface WhatsAppConfig {
  provider: string;
  apiToken: string;
  senderNumber: string;
  testRecipientNumber: string;
}

export const initialWhatsAppConfig: WhatsAppConfig = {
  provider: '',
  apiToken: '',
  senderNumber: '',
  testRecipientNumber: '',
};
