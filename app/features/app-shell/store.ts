import { makeObservable, observable } from "mobx";

export class AppStore {
    _appName: string = "WMN Doctors";
    _logoPath: string = "https://ik.imagekit.io/raghu/logo_t_5D08wWR.png?updatedAt=1762907714011";
    _slogan: string = "Your trusted healthcare management solution";

    constructor() {
        makeObservable(this, {
            _appName: observable,
            _logoPath: observable,
            _slogan: observable,
        });
    }

    get appName(): string {
        return this._appName;
    }

    get logoPath(): string {
        return this._logoPath;
    }

    get slogan(): string {
        return this._slogan;
    }
}