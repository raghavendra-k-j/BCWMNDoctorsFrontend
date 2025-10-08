import { makeObservable, observable } from "mobx";
import { UserItem } from "@/domain/usermgmt/models/user-item";
import { DoctorItem } from "@/domain/usermgmt/models/doctor-item";

export class UserDetailStore {
    user: UserItem | DoctorItem | null = null;
    isLoading = false;
    error: string | null = null;

    constructor() {
        makeObservable(this, {
            user: observable,
            isLoading: observable,
            error: observable
        });
    }

    setUser(user: UserItem | DoctorItem | null) {
        this.user = user;
    }

    setLoading(loading: boolean) {
        this.isLoading = loading;
    }

    setError(error: string | null) {
        this.error = error;
    }
}