import { buildEmailValidator, buildPasswordValidator, buildPhoneValidator } from "@/domain/validation/common-validations";

export function buildIdentifierValidator() {
    return buildEmailValidator({ required: () => true });
}

export function buildLoginPasswordValidator({ required = () => true } = {}) {
    return buildPasswordValidator({ required });
}