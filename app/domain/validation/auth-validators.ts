import { getIdentifierType } from "@/core/utils/identifier-util";
import { buildPasswordValidator } from "@/domain/validation/common-validations";
import type { TFunction } from "i18next";

// Handles email, phone and username
export function buildStaffIdentifierValidator({ t }: { t: TFunction }) {
    return (value: string) => {
        if (!value) {
            return t("validations.validStaffIdentifier", { ns: "auth" });
        }
        
        const type = getIdentifierType(value);
        if (type === 'unknow') {
           // For staff, 'unknow' maps to username, which is valid if it meets length requirements (handled elsewhere or assumed valid format here)
           // But actually getIdentifierType returns 'unknow' for anything not email/phone. 
           // If we assume username is anything that is not email/phone, then it's valid.
           // However, if we want to enforce specific username rules, we should do it here. 
           // For now, let's assume 'unknow' is potentially a username.
           // You might want to add a minimum length check for username if desired.
           if (value.trim().length < 3) { // rudimentary check
                return t("validations.validStaffIdentifier", { ns: "auth" });
           }
        }
        // email and phone are valid types for staff
        return null;
    };
}

// Handles only email and phone number
export function buildPatientIdentifierValidator({ t }: { t: TFunction }) {
    return (value: string) => {
        if (!value) {
            return t("validations.validPatientIdentifier", { ns: "auth" });
        }
        const type = getIdentifierType(value);
        if (type === 'email' || type === 'phone') {
            return null;
        }
        return t("validations.validPatientIdentifier", { ns: "auth" });
    };
}

export function buildLoginPasswordValidator({ t, required = () => true }: { t: TFunction, required?: (() => boolean) }) {
    return buildPasswordValidator({ required });
}
