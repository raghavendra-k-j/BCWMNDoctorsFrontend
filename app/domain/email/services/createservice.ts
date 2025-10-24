import type { EmailTemplate } from "../models/createmodel";

const API_BASE = "/api/email-templates";

export const EmailTemplateService = {
  async create(template: EmailTemplate) {
    const response = await fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...template,
        subject: template.subject.trim(),
        customVariables: template.customVariables?.trim(),
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || "Failed to create template");
    }

    return response.json();
  },

  async getById(id: string): Promise<EmailTemplate> {
    const response = await fetch(`${API_BASE}/${id}`);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || "Failed to fetch template");
    }

    return response.json();
  },

  async update(id: string, template: EmailTemplate) {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...template,
        subject: template.subject.trim(),
        customVariables: template.customVariables?.trim(),
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || "Failed to update template");
    }

    return response.json();
  },

  async delete(id: string) {
    const response = await fetch(`${API_BASE}/${id}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || "Failed to delete template");
    }

    return response.json();
  },

  async list(): Promise<EmailTemplate[]> {
    const response = await fetch(API_BASE);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || "Failed to fetch templates");
    }

    return response.json();
  }
};