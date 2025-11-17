import { MOBILE_IND_FIXED_LENGTH } from '../common/const/common-entity-const';
import type { PhoneNumber } from '../common/models/phone-number';

export function validatePhone({
    value,
    label = "Mobile",
    required = true,
    length = MOBILE_IND_FIXED_LENGTH,
    requiredError = '{label} is required',
    invalidFormatError = '{label} must be a valid {length}-digit mobile number',
}: {
    value: string;
    label?: string;
    required?: boolean;
    length?: number;
    requiredError?: string;
    invalidFormatError?: string;
}): string | null {
    // const trimmedValue = value.trim();

    const trimmedValue = value.replace(/^\+91/, "").trim();
    if (required && trimmedValue.length === 0) {
        return requiredError.replace('{label}', label);
    }

    if (trimmedValue.length > 0) {
        const mobileRegex = new RegExp(`^\\d{${length}}$`);
        if (!mobileRegex.test(trimmedValue)) {
            return invalidFormatError.replace('{label}', label).replace('{length}', length.toString());
        }
    }

    return null;
}