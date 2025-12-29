/**
 * Password change requirement indicating if and why a user must change their password.
 */
export enum PasswordChangeRequirement {
    /** No password change required */
    NONE = "NONE",
    /** First-time login - must set new password */
    FIRST_LOGIN = "FIRST_LOGIN",
    /** Suspected security breach or compromise */
    SECURITY_CONCERN = "SECURITY_CONCERN",
}


export function isPasswordChangeRequired(requirement: PasswordChangeRequirement) {
    return requirement !== PasswordChangeRequirement.NONE;
}