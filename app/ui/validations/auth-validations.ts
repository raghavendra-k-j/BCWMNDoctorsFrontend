export function validate_login_identifier(value: string): true | string {
    if (!value?.trim()) {
        return "Please enter your email address or mobile number.";
    }
    return true;
}

export function validate_login_password(value: string): true | string {
    if (!value?.trim()) {
        return "Please enter your password.";
    }
    return true;
}
