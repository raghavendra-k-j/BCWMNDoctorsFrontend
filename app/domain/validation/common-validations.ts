import { required } from "@/core/validation/common";
import { email, max, min, phone } from "@/core/validation/string";
import { composeRules } from "@/core/validation/validator";
import { EMAIL_MAX_LENGTH, NAME_PART_MAX_LENGTH, NAME_PART_MIN_LENGTH, PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "../common/const/common-entity-const";

export function buildEmailValidator({ required: isRequired = () => true }: { required?: () => boolean } = {}) {
    return composeRules<string>([
        isRequired() ? required('Email is required') : () => null,
        email('Invalid email address'),
        max(EMAIL_MAX_LENGTH, `Email must be at most {{max}} characters`)
    ]);
}

export function buildPhoneValidator({ required: isRequired = () => true }: { required?: () => boolean } = {}) {
    return composeRules<string>([
        isRequired() ? required('Phone number is required') : () => null,
        phone('Invalid phone number')
    ]);
}

export function buildNamePartValidator(
    label: string,
    { required: isRequired = () => true }: { required?: () => boolean } = {}
) {
    return composeRules<string>([
        isRequired() ? required(`${label} is required`) : () => null,
        min(NAME_PART_MIN_LENGTH, `${label} must be at least {{min}} characters`),
        max(NAME_PART_MAX_LENGTH, `${label} must be at most {{max}} characters`)
    ]);
}

export function buildNotNullValidator<T>(message: string) {
    return composeRules<T | null>([
        required(message)
    ]);
}


export function buildPasswordValidator({ required: isRequired = () => true }: { required?: () => boolean } = {}) {
    return composeRules<string>([
        isRequired() ? required('Password is required') : () => null,
        min(PASSWORD_MIN_LENGTH, `Password must be at least {{min}} characters`),
        max(PASSWORD_MAX_LENGTH, `Password must be at most {{max}} characters`)
    ]);
}