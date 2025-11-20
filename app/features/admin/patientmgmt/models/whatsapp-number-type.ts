export type WhatsappNumberType = {
    value: string;
    label: string;
}

export const WHATSAPP_TYPE_OPTIONS: WhatsappNumberType[] = [
    { value: "NOT_AVAILABLE", label: "Not Available" },
    { value: "SAME_AS_PRIMARY", label: "Same as Primary Phone" },
    { value: "DIFFERENT", label: "Different Number" },
];