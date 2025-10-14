export interface EmailTemplate {
  id: string;
  useCase: string;
  subject: string;
  body: string;
  status: "Active" | "Inactive";
  createdBy: string;
  modifiedOn: string;
}
