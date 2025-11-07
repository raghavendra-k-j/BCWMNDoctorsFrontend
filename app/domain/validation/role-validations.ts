import validator from 'validator';
import { ROLE_DESCRIPTION_MAX_LENGTH, ROLE_NAME_MAX_LENGTH, ROLE_NAME_MIN_LENGTH } from "../common/const/role-const";

export function validateRoleName(value: string, t?: (key: string, options?: any) => string): string | null {
    if (validator.isEmpty(value)) {
        return t ? t('roles_validation_name_required') : "Role name is required";
    }
    if (!validator.isLength(value, { min: ROLE_NAME_MIN_LENGTH, max: ROLE_NAME_MAX_LENGTH })) {
        return t 
            ? t('roles_validation_name_length', { min: ROLE_NAME_MIN_LENGTH, max: ROLE_NAME_MAX_LENGTH })
            : `Role name must be at least ${ROLE_NAME_MIN_LENGTH} characters and at most ${ROLE_NAME_MAX_LENGTH} characters`;
    }
    return null;
}

export function validateRoleDescription(value: string, t?: (key: string, options?: any) => string): string | null {
    if (validator.isEmpty(value)) {
        return t ? t('roles_validation_description_required') : "Role description is required";
    }
    if (!validator.isLength(value, { min: 0, max: ROLE_DESCRIPTION_MAX_LENGTH })) {
        return t 
            ? t('roles_validation_description_length', { max: ROLE_DESCRIPTION_MAX_LENGTH })
            : `Role description must be at most ${ROLE_DESCRIPTION_MAX_LENGTH} characters`;
    }
    return null;
}

export function validateRolePermissions(selectedPermissionIds: Set<string>, t?: (key: string) => string): string | null {
    if (selectedPermissionIds.size === 0) {
        return t ? t('roles_validation_permissions_required') : "At least one permission must be selected";
    }
    return null;
}