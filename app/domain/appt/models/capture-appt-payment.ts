import { z } from "zod";

export const CaptureApptPaymentReqSchema = z.object({
    apptId: z.string(),
    pgPaymentId: z.string(),
    pgOrderId: z.string(),
    pgSignature: z.string(),
});

export type CaptureApptPaymentReq = z.infer<typeof CaptureApptPaymentReqSchema>;