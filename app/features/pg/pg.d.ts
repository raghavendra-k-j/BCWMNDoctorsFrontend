/**
 * Razorpay SDK Type Definitions
 */

declare global {
    interface Window {
        Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
    }
}

export interface RazorpayOptions {
    key: string;
    order_id: string;
    handler: (response: RazorpaySuccessResponse) => void;
    prefill?: {
        name?: string;
        email?: string;
        contact?: string;
    };
    theme?: {
        color?: string;
    };
    modal?: {
        ondismiss?: () => void;
        escape?: boolean;
        backdropclose?: boolean;
        confirm_close?: boolean;
    };
    notes?: Record<string, string>;
}

export interface RazorpayInstance {
    open: () => void;
    close: () => void;
    on: (event: "payment.failed" | "ready" | "checkout.error", handler: (response: RazorpayEventResponse) => void) => void;
}

export interface RazorpaySuccessResponse {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
}

export interface RazorpayErrorResponse {
    error: {
        code: string;
        description: string;
        source: string;
        step: string;
        reason: string;
        metadata?: {
            order_id?: string;
            payment_id?: string;
        };
    };
}

// Union type for all Razorpay events
export type RazorpayEventResponse = RazorpayErrorResponse | Record<string, unknown>;

export {};

