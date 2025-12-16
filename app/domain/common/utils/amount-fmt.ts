
export function formatAmt(amount: number) {
    return amount % 1 === 0 ? amount : amount.toFixed(2);
}

export function formatAmtWithSymbol(amount: number) {
    return `₹ ${formatAmt(amount)}`;
}