import {
    ROLE_DESCRIPTION_MAX_LENGTH,
    ROLE_NAME_MAX_LENGTH, ROLE_NAME_MIN_LENGTH
} from "../common/const/role-const";

import { required } from "@/core/validation/common";
import { max, min } from '@/core/validation/string';
import { composeRules } from '@/core/validation/validator';

export function buildRoleNameValidator() {
    return composeRules([
        required("Role name is required"),
        min(ROLE_NAME_MIN_LENGTH, `Role name must be at least {{min}} characters`),
        max(ROLE_NAME_MAX_LENGTH, `Role name must be at most {{max}} characters`),
    ]);
}


export function buildRoleDescriptionValidator() {
    return composeRules([
        required("Role description is required"),
        max(ROLE_DESCRIPTION_MAX_LENGTH, `Role description must be at most {{max}} characters`),
    ]);
}