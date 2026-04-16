import type { JsonObject } from '@/core/types/json';
import { PagedReqSchema } from '@/domain/common/models/paged-req';
import { PagedRes } from '@/domain/common/models/paged-res';
import { SortCriteriaSchema } from '@/domain/common/models/sort-criteria';
import { z } from 'zod';
import { formatLocalDateTimeIso, formatLocalDateIso } from '@/core/utils/date-fmt';


export const QueryApptListReqSchema = PagedReqSchema.extend({
    // Status filters
    derivedStatuses: z.array(z.string()).nullable(),
    derivedPaymentStatuses: z.array(z.string()).nullable(),

    // Search query
    query: z.string().nullable(),

    // Entity ID filters
    patientIds: z.array(z.string()).nullable(),
    doctorIds: z.array(z.string()).nullable(),
    createdByIds: z.array(z.string()).nullable(),
    clinicalCategoryIds: z.array(z.string()).nullable(),
    apptTypeIds: z.array(z.string()).nullable(),

    // Medical records status filter
    medicalRecordsStatuses: z.array(z.string()).nullable(),

    // Appointment date-only bounds. Inclusive by calendar date.
    // Example: apptDateFromInclusive=2026-04-11 and apptDateToInclusive=2026-04-12
    // include appointments on April 11 and April 12.
    // Do not send these together with apptDateTimeFromInclusive/apptDateTimeToExclusive.
    apptDateFromInclusive: z.date().transform(formatLocalDateIso).nullable().optional(),
    apptDateToInclusive: z.date().transform(formatLocalDateIso).nullable().optional(),

    // Appointment datetime bounds for overlap filtering.
    // `fromInclusive` is inclusive and `toExclusive` is exclusive.
    // Example: 2026-04-11T09:00 to 2026-04-11T18:01 includes the full 6:00 PM minute.
    apptDateTimeFromInclusive: z.date().transform(formatLocalDateTimeIso).nullable(),
    apptDateTimeToExclusive: z.date().transform(formatLocalDateTimeIso).nullable(),

    // Created-at date-only bounds. Inclusive by calendar date.
    // Example: createdDateToInclusive=2026-04-11 includes records created on April 11.
    // Do not send these together with createdDateTimeFromInclusive/createdDateTimeToExclusive.
    createdDateFromInclusive: z.date().transform(formatLocalDateIso).nullable().optional(),
    createdDateToInclusive: z.date().transform(formatLocalDateIso).nullable().optional(),

    // Created-at datetime bounds. `fromInclusive` is inclusive and `toExclusive` is exclusive.
    // Example: createdDateTimeToExclusive=2026-04-12T00:00 includes the full day of 2026-04-11.
    createdDateTimeFromInclusive: z.date().transform(formatLocalDateTimeIso).nullable(),
    createdDateTimeToExclusive: z.date().transform(formatLocalDateTimeIso).nullable(),

    // Sort parameters
    sortCriteria: z.array(SortCriteriaSchema).nullable(),
});

export type QueryApptListReq = z.input<typeof QueryApptListReqSchema>;

//#region Appointment List Response
export const ApptStatusCountsSchema = z.object({
    paymentPending: z.number(),
    reservationExpired: z.number(),
    confirmed: z.number(),
    cancelled: z.number(),
    completed: z.number(),
    expired: z.number(),
});

export const DateCountsSchema = z.object({
    today: z.number(),
    upcoming: z.number(),
    past: z.number(),
});

export enum ApptStaffListTabStatus {
    ALL = "All",
    PENDING_PAYMENT = "Pending Payment",
    CONFIRMED = "Confirmed",
    COMPLETED = "Completed",
    CANCELLED = "Cancelled",
    EXPIRED = "Expired"
}

export enum ApptPatientListTabStatus {
    ALL = "All",
    CONFIRMED = "Confirmed",
    PENDING_PAYMENT = "Pending Payment",
    COMPLETED = "Completed",
    CANCELLED = "Cancelled",
    EXPIRED = "Expired"
}

export type ApptStatusCounts = z.infer<typeof ApptStatusCountsSchema>;
export type DateCounts = z.infer<typeof DateCountsSchema>;

export class ApptListPagedRes<T> extends PagedRes<T> {
    statusCounts: ApptStatusCounts;
    dateCounts: DateCounts;

    constructor({ content, totalElements, pageNumber, pageSize, statusCounts, dateCounts }: {
        content: T[];
        totalElements: number;
        pageNumber: number;
        pageSize: number;
        statusCounts: ApptStatusCounts;
        dateCounts: DateCounts;
    }) {
        super({ content, totalElements, pageNumber, pageSize });
        this.statusCounts = statusCounts;
        this.dateCounts = dateCounts;
    }

    static fromJsonWithCounts<T>(json: JsonObject, parser: (item: JsonObject) => T): ApptListPagedRes<T> {
        return new ApptListPagedRes({
            content: json.content.map(parser),
            totalElements: json.totalElements,
            pageNumber: json.pageNumber,
            pageSize: json.pageSize,
            statusCounts: ApptStatusCountsSchema.parse(json.statusCounts),
            dateCounts: DateCountsSchema.parse(json.dateCounts ?? { today: 0, upcoming: 0, past: 0 })
        });
    }
}
//#endregion
