export interface EmailTemplate {
  id: number;
  useCase: { label: string; value: string };
  subject: string;
  body: string; // HTML content
  placeholders: string[];
  status: { label: string; value: string };
  updatedAt: string;
  updatedBy: string;
}
