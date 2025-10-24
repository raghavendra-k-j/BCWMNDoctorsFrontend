// domain/sms/services/sms-create-edit-service.ts

import type { SmsTemplate } from "../models/sms-model";

const API_BASE = "/api/sms-templates";

export async function createSmsTemplate(data: SmsTemplate) {
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Failed to create SMS template");
  }

  return await res.json();
}

export async function updateSmsTemplate(id: string, data: SmsTemplate) {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Failed to update SMS template");
  }

  return await res.json();
}

export async function getSmsTemplate(id: string): Promise<SmsTemplate> {
  const res = await fetch(`${API_BASE}/${id}`);
  if (!res.ok) throw new Error("Failed to fetch SMS template");
  return await res.json();
}
