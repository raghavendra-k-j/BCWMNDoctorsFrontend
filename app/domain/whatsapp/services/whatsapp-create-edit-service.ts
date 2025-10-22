// domain/whatsapp/services/whatsapp-create-edit-service.ts

import type{ WhatsappTemplate } from "../models/whatsapp-model";

const API_BASE = "/api/whatsapp-templates";

// CREATE WhatsApp template
export async function createWhatsappTemplate(data: WhatsappTemplate) {
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Failed to create WhatsApp template");
  }

  return await res.json();
}

// UPDATE WhatsApp template
export async function updateWhatsappTemplate(id: string, data: WhatsappTemplate) {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || "Failed to update WhatsApp template");
  }

  return await res.json();
}

// GET WhatsApp template by ID
export async function getWhatsappTemplate(id: string): Promise<WhatsappTemplate> {
  const res = await fetch(`${API_BASE}/${id}`);
  if (!res.ok) throw new Error("Failed to fetch WhatsApp template");
  return await res.json();
}
