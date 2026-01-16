import z from "zod";

export type ApptPgViewProps = {
    appointmentId: string;
    onPaymentSuccess: OnApptPaymentSuccess;
    onPaymentFailure: OnApptPaymentFailure;
    openPaymentOnLoad?: boolean;
}

export type RazorpayResponse = {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
}


export const RazorpayErrorSchema = z.object({
    error: z.object({
        code: z.string(),
    })
});
export type RazorpayError = z.infer<typeof RazorpayErrorSchema>;

export type OnApptPaymentSuccess = () => void;
export type OnApptPaymentFailure = () => void;