import type { JsonObject } from '@/core/types/json';
import { PagedReqSchema } from '@/domain/common/models/paged-req';
import { PagedRes } from '@/domain/common/models/paged-res';
import { SortCriteriaSchema } from '@/domain/common/models/sort-criteria';
import { z } from 'zod';


export const QueryApptListReqSchema = PagedReqSchema.extend({
    sort: z.array(SortCriteriaSchema).nullable(),
    doctorId: z.number().nullable(),
    patientId: z.string().nullable(),
    derivedStatuses: z.array(z.string()).nullable(),
    derivedPaymentStatuses: z.array(z.string()).nullable(),
    filterStatus: z.string().nullable(),
    startsAt: z.date().nullable(),
    endsAt: z.date().nullable(),
    createdById: z.number().nullable(),
    createdFrom: z.date().nullable(),
    createdTo: z.date().nullable(),
    query: z.string().nullable(),
});

export type QueryApptListReq = z.infer<typeof QueryApptListReqSchema>;

//#region Appointment List Response
export const ApptStatusCountsSchema = z.object({
    paymentPending: z.number(),
    reservationExpired: z.number(),
    confirmed: z.number(),
    cancelled: z.number(),
    completed: z.number(),
});

export enum ApptStaffListTabStatus {
    ALL = "All",
    TENTATIVE = "Pending Payment",
    CONFIRMED = "Confirmed",
    COMPLETED = "Completed",
    CANCELLED = "Cancelled"
}

export enum ApptPatientListTabStatus {
    ALL = "All",
    TENTATIVE = "Pending Payment",
    CONFIRMED = "Confirmed",
    COMPLETED = "Completed",
    CANCELLED = "Cancelled"
}

export type ApptStatusCounts = z.infer<typeof ApptStatusCountsSchema>;

export class ApptListPagedRes<T> extends PagedRes<T> {
    statusCounts: ApptStatusCounts;

    constructor({ content, totalElements, pageNumber, pageSize, statusCounts }: {
        content: T[];
        totalElements: number;
        pageNumber: number;
        pageSize: number;
        statusCounts: ApptStatusCounts;
    }) {
        super({ content, totalElements, pageNumber, pageSize });
        this.statusCounts = statusCounts;
    }

    static fromJsonWithCounts<T>(json: JsonObject, parser: (item: JsonObject) => T): ApptListPagedRes<T> {
        return new ApptListPagedRes({
            content: json.content.map(parser),
            totalElements: json.totalElements,
            pageNumber: json.pageNumber,
            pageSize: json.pageSize,
            statusCounts: ApptStatusCountsSchema.parse(json.statusCounts)
        });
    }
}
//#endregion