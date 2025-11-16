
export function formatAmt(amount: number) {
    return amount.toFixed(2);
}

export function formatAmtWithSymbol(amount: number) {
    return `₹${amount.toFixed(2)}`;
}