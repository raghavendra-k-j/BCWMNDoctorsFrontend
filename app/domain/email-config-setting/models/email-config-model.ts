export type EncryptionType = "SSL" | "TLS" | "None";

export interface EmailConfig {
  host: string;
  port: string;
  email: string;
  username: string;
  password: string;
  encryption: EncryptionType;
}

export const initialEmailConfig: EmailConfig = {
  host: "",
  port: "587",
  email: "",
  username: "",
  password: "",
  encryption: "TLS",
};
