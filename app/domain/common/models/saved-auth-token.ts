import { AuthToken } from "./auth-token";
import { UserType } from "./user-type";

/**
 * Represents saved authentication details including the auth token and user type.
 * Used for auto-login functionality where we need to know both the token and user type.
 */
export class SavedAuthToken {
    public readonly authToken: AuthToken;
    public readonly userType: UserType;

    constructor({ authToken, userType }: { authToken: AuthToken; userType: UserType }) {
        this.authToken = authToken;
        this.userType = userType;
    }
}