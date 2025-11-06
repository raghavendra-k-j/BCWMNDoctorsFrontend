import { z } from "zod";
import { ROLE_NAME_MAX_LENGTH, ROLE_DESCRIPTION_MAX_LENGTH } from "../../domain/common/const/role-const";
import type { TFunction } from "i18next";

export function createRoleFormSchema({ t }: { t: TFunction }) {

    // Name Validation
    const roleNameSchema = z.string()
        .min(1, { message: t("role_form_name_required") })
        .max(ROLE_NAME_MAX_LENGTH, { message: t("role_form_name_max_length", { max: ROLE_NAME_MAX_LENGTH }) });

    // Description Validation
    const roleDescriptionSchema = z.string()
        .max(ROLE_DESCRIPTION_MAX_LENGTH, { message: t("role_form_description_max_length", { max: ROLE_DESCRIPTION_MAX_LENGTH }) });

    return z.object({
        name: roleNameSchema,
        description: roleDescriptionSchema,
    });
}