export interface QueryPatientApptsReq {
    patientId: string;
    searchQuery: string;
    pageNumber: number;
    pageSize: number;
    statuses: string[];
    paymentStatuses: string[];
    slotStartsAt?: Date;
    slotEndsAt?: Date;
}
