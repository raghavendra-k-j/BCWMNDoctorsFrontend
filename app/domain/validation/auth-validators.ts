import { getIdentifierType } from "@/core/utils/identifier-util";
import { buildPasswordValidator } from "@/domain/validation/common-validations";
import { authNamespace } from "@/i18n/namespaces";
import type { TFunction } from "i18next";


export function buildIdentifierValidator({ t }: { t: TFunction }) {
    return (value: string) => {
        if (!value) {
            return t("validations.validIdentifier", { ns: authNamespace });
        }
        const type = getIdentifierType(value);
        if (type === 'unknow') {
            return t("validations.validIdentifier", { ns: authNamespace });
        }
        return null;
    }
}

export function buildLoginPasswordValidator({ t, required = () => true }: { t: TFunction, required?: (() => boolean) }) {
    return buildPasswordValidator({ required });
}
