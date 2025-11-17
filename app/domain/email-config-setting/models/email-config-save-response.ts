export class EmailConfigResponse {
  host!: string;
  port!: number;
  username!: string;
  email!: string;
  encryption!: string;

  static fromJson(json: any): EmailConfigResponse {
    const obj = new EmailConfigResponse();
    obj.host = json.host;
    obj.port = json.port;
    obj.username = json.username;
    obj.email = json.from_email;
    obj.encryption = json.encryption_type;
    return obj;
  }
}

// src/domain/email-config-setting/models/email-config-save-request.ts

export class EmailConfigSaveRequest {
  host!: string;
  port!: number;
  username!: string;
  password!: string;
  from_email!: string;
  display_name!: string;
  encryption_type!: string;

  constructor(config: any) {
    this.host = config.host;
    this.port = Number(config.port);
    this.username = config.username;
    this.password = config.password;
    this.from_email = config.email;
    this.display_name = config.username;
    this.encryption_type = config.encryption;
  }

  static fromConfig(config: any): EmailConfigSaveRequest {
    return new EmailConfigSaveRequest(config);
  }
}
