/**
 * 2FA Configuration
 *
 * TWO_FA_ENABLED: Set to `true` to enable 2FA on login.
 * Set to `false` to bypass 2FA entirely (default during development).
 *
 * TODO: Replace this static flag with an API call once the backend
 * provides a /2fa-config (or similar) endpoint that returns whether
 * 2FA is required for this facility.
 */
export const TWO_FA_ENABLED = false;
