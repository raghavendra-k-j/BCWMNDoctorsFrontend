import type { Amount } from "@/domain/payments/models/amount";

export function formatAmt(amount: Amount) {
    return amount.value;
}

export function formatAmtWithSymbol(amount: Amount) {
    return `₹${amount.value.toFixed(2)}`;
}