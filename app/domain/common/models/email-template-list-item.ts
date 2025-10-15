import type { EmailTemplateStatus } from "./email-template-status";
import type { EmailTemplateUseCase } from "./email-template-use-case";

/**
 * Email Template List Item
 * Represents a single email template in the list view
 */
export interface EmailTemplateListItem {
    id: number;
    useCase: EmailTemplateUseCase;
    subject: string;
    body: string;
    status: EmailTemplateStatus;
    createdAt: Date;
    updatedAt: Date;
    createdBy: string;
    updatedBy: string;
}
