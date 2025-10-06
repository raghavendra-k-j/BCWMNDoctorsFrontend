import { AdminUser } from "@/domain/common/models/admin-user";
import type { AuthToken } from "@/domain/common/models/auth-token";
import type { CurrentUser } from "@/domain/common/models/current-user";
import { UserRole } from "@/domain/common/models/user-role";
import { UserRoleType } from "@/domain/common/models/user-role-type";
import { action, makeObservable, observable } from "mobx";

export class SessionStore {

    _currentUser: CurrentUser | null = null;
    _authToken: AuthToken | null = null;

    constructor() {
        makeObservable(this, {
            _currentUser: observable.ref,
            _authToken: observable.ref,
            updateSession: action,
        });
        this.initDummyUser();
    }

    initDummyUser() {
        this._currentUser = new AdminUser({
            id: 1,
            userType: UserRoleType.ADMIN,
            email: "dr.shivaram@gmail.com",
            firstName: "Shivaram",
            lastName: "Rajgopal",
            role: new UserRole({
                id: 1,
                name: "Doctor",
            })
        });
    }


    get currentUser(): CurrentUser {
        return this._currentUser!;
    }

    get isLoggedIn(): boolean {
        return this._currentUser !== null;
    }

    get isAdminLoggedIn(): boolean {
        return this.isLoggedIn && this.currentUser.isAdmin;
    }


    get authToken(): AuthToken {
        return this._authToken!;
    }

    updateSession({ currentUser, authToken }: { currentUser: CurrentUser; authToken: AuthToken }) {
        this._currentUser = currentUser;
        this._authToken = authToken;
    }

}
