import { ResEither } from "@/core/utils/res-either";
import { AppError } from "@/core/error/app-error";
import { EmailTemplateStatus } from "../models/email-template-status";
import { EmailTemplateUseCase } from "../models/email-template-use-case";
import { PageInfo } from "../models/page-info";
import type { QueryEmailTemplatesReq, QueryEmailTemplatesRes } from "../models/query-email-templates-models";
import type { EmailTemplateListItem } from "../models/email-template-list-item";

/**
 * Corrected mock data with proper EmailTemplateUseCase references
 */
const mockTemplates: EmailTemplateListItem[] = [
    {
        id: 1,
        useCase: EmailTemplateUseCase.REGISTRATION_CONFIRMATION_PATIENT,
        subject: "Welcome to Our Platform",
        body: "<p>Hi {{user_name}},</p><p>Welcome to our platform! Your account has been successfully created.</p><p>Thank you!</p>",
        status: EmailTemplateStatus.ACTIVE,
        createdAt: new Date("2025-01-10"),
        updatedAt: new Date("2025-01-15"),
        createdBy: "Admin User",
        updatedBy: "Admin User"
    },
    {
        id: 2,
        useCase: EmailTemplateUseCase.APPOINTMENT_BOOKING_CONFIRMATION_PATIENT,
        subject: "Appointment Confirmed",
        body: "<p>Hi {{user_name}},</p><p>Your appointment is confirmed for {{date}} at {{time}}.</p><p>Thank you!</p>",
        status: EmailTemplateStatus.ACTIVE,
        createdAt: new Date("2025-01-12"),
        updatedAt: new Date("2025-01-20"),
        createdBy: "Admin User",
        updatedBy: "Admin User"
    },
    {
        id: 3,
        useCase: EmailTemplateUseCase.APPOINTMENT_REMINDER_PATIENT,
        subject: "Appointment Reminder",
        body: "<p>Hi {{user_name}},</p><p>This is a reminder for your appointment on {{date}} at {{time}}.</p><p>Looking forward to seeing you!</p>",
        status: EmailTemplateStatus.ACTIVE,
        createdAt: new Date("2025-01-14"),
        updatedAt: new Date("2025-01-18"),
        createdBy: "Admin User",
        updatedBy: "Admin User"
    },
    {
        id: 4,
        useCase: EmailTemplateUseCase.FOLLOW_UP_DUE_REMINDER,
        subject: "Follow-up Due Reminder",
        body: "<p>Hi {{user_name}},</p><p>You have an upcoming follow-up visit. Please make sure to attend.</p>",
        status: EmailTemplateStatus.INACTIVE,
        createdAt: new Date("2025-01-05"),
        updatedAt: new Date("2025-01-10"),
        createdBy: "Admin User",
        updatedBy: "Admin User"
    },
    {
        id: 5,
        useCase: EmailTemplateUseCase.MISSED_APPOINTMENT_ALERT_PATIENT,
        subject: "Missed Appointment Alert",
        body: "<p>Hi {{user_name}},</p><p>You missed your appointment on {{date}} at {{time}}. Please contact us.</p>",
        status: EmailTemplateStatus.ACTIVE,
        createdAt: new Date("2025-01-16"),
        updatedAt: new Date("2025-01-22"),
        createdBy: "Admin User",
        updatedBy: "Admin User"
    },
    {
        id: 6,
        useCase: EmailTemplateUseCase.PAYMENT_NOTIFICATION,
        subject: "Payment Notification",
        body: "<p>Hi {{user_name}},</p><p>Your payment has been processed successfully.</p>",
        status: EmailTemplateStatus.ACTIVE,
        createdAt: new Date("2025-01-08"),
        updatedAt: new Date("2025-01-12"),
        createdBy: "Admin User",
        updatedBy: "Admin User"
    },
    {
        id: 7,
        useCase: EmailTemplateUseCase.HEALTH_TIPS_OR_EVENTS,
        subject: "Health Tips & Updates",
        body: "<p>Hi {{user_name}},</p><p>Here are some health tips and event updates for you.</p>",
        status: EmailTemplateStatus.ACTIVE,
        createdAt: new Date("2025-01-11"),
        updatedAt: new Date("2025-01-16"),
        createdBy: "Admin User",
        updatedBy: "Admin User"
    },
    {
        id: 8,
        useCase: EmailTemplateUseCase.LAB_REPORT_AVAILABILITY,
        subject: "Lab Report Available",
        body: "<p>Hi {{user_name}},</p><p>Your lab report is now available. Please check your account.</p>",
        status: EmailTemplateStatus.INACTIVE,
        createdAt: new Date("2025-01-09"),
        updatedAt: new Date("2025-01-14"),
        createdBy: "Admin User",
        updatedBy: "Admin User"
    }
];

/**
 * Query email templates with pagination and filters
 */
export async function queryEmailTemplates(
    req: QueryEmailTemplatesReq
): Promise<ResEither<AppError, QueryEmailTemplatesRes>> {
    return new Promise((resolve) => {
        setTimeout(() => {
            let filteredTemplates = [...mockTemplates];

            // Filter by search query
            if (req.searchQuery) {
                const query = req.searchQuery.toLowerCase();
                filteredTemplates = filteredTemplates.filter(
                    (t) =>
                        t.subject.toLowerCase().includes(query) ||
                        t.useCase.label.toLowerCase().includes(query) ||
                        t.useCase.value.toLowerCase().includes(query)
                );
            }

            // Filter by use case
            if (req.useCase) {
                filteredTemplates = filteredTemplates.filter((t) =>
                    t.useCase.equals(req.useCase)
                );
            }

            // Filter by status
            if (req.status) {
                filteredTemplates = filteredTemplates.filter((t) =>
                    t.status.equals(req.status)
                );
            }

            // Pagination
            const totalItems = filteredTemplates.length;
            const startIndex = (req.page - 1) * req.pageSize;
            const endIndex = startIndex + req.pageSize;
            const paginatedItems = filteredTemplates.slice(startIndex, endIndex);

            const pageInfo = new PageInfo({
                totalItems,
                pageSize: req.pageSize,
                currentPage: req.page,
            });

            const response: QueryEmailTemplatesRes = {
                items: paginatedItems,
                pageInfo,
            };

            resolve(ResEither.data(response));
        }, 500); // simulate network delay
    });
}

/**
 * Get a single email template by id from the mock store.
 */
export async function getEmailTemplate(id: number): Promise<ResEither<AppError, EmailTemplateListItem>> {
    return new Promise((resolve) => {
        setTimeout(() => {
            const tpl = mockTemplates.find((t) => t.id === id);
            if (!tpl) {
                return resolve(ResEither.error(new AppError({ message: 'Not found', description: 'Email template not found' })));
            }
            resolve(ResEither.data(tpl));
        }, 300);
    });
}
