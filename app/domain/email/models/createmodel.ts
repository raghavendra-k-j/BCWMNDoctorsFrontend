// Email template form model
export interface EmailTemplate {
  subject: string;
  body: string;
  useCase: string;
  status: string;
  customVariables?: string;
}

// Optional validation errors
export interface FormErrors {
  subject?: string;
  useCase?: string;
  status?: string;
  body?: string;
}

// Use case options (can be extended or loaded dynamically)
export const EmailTemplateUseCase = {
  list: [
    { value: "user_signup", label: "User Signup" },
    { value: "password_reset", label: "Password Reset" },
    { value: "newsletter", label: "Newsletter" },
  ],
};

// Status options
export const EmailTemplateStatus = {
  list: [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
    { value: "archived", label: "Archived" },
  ],
};
