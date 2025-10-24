// src/domain/email-config-setting/models/email-config-model.ts

export type EncryptionType = "SSL" | "TLS" | "None";

export interface EmailConfig {
  host: string;
  port: string;
  email: string;
  username: string;
  password: string;
  encryption: EncryptionType;
}
