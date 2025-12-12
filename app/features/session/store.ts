import { clearSavedAuthDetails } from "@/domain/auth/services/auth-service";
import type { AuthToken } from "@/domain/common/models/auth-token";
import type { CurrentStaffUser } from "@/domain/common/models/current-staff-user";
import type { CurrentUser } from "@/domain/common/models/current-user";
import { PatientUser } from "@/domain/common/models/patient-user";
import { UserType } from "@/domain/common/models/user-type";
import { addAuthInterceptor } from "@/infra/api/api";
import { action, makeObservable, observable } from "mobx";

export class SessionStore {
    _currentUser: CurrentUser | null = null;
    _authToken: AuthToken | null = null;

    constructor() {
        makeObservable(this, {
            _currentUser: observable.ref,
            _authToken: observable.ref,
            updateSession: action,
            logout: action,
        });
        this.setUpAuthInterceptor();
    }

    private setUpAuthInterceptor() {
        addAuthInterceptor({
            getAuthToken: () => this._authToken,
        });
    }

    get currentUser(): CurrentUser {
        return this._currentUser!;
    }

    get patientUser(): PatientUser{
         //return this.currentUser as PatientUser;
        return new PatientUser({
        id: 1001202512111,
        userType: UserType.PATIENT,
        fullName: "Prem Kumari",
    });
    }

    get adminUser(): CurrentStaffUser {
        return this.currentUser as CurrentStaffUser;
    }

    get isLoggedIn(): boolean {
        return this._currentUser !== null;
    }

    get isAdminLoggedIn(): boolean {
        return this.isLoggedIn && this.currentUser.isStaff;
    }


    get isPatientLoggedIn(): boolean {
        return this.isLoggedIn && this.currentUser.isPatient;
    }

    get authToken(): AuthToken {
        return this._authToken!;
    }

    updateSession({ currentUser, authToken }: { currentUser?: CurrentUser | null; authToken?: AuthToken | null }) {
        if (currentUser !== undefined) this._currentUser = currentUser;
        if (authToken !== undefined) this._authToken = authToken;
    }

    logout() {
        this._currentUser = null;
        this._authToken = null;
        clearSavedAuthDetails();
    }

}
