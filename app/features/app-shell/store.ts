import { facilityConfig } from "@/core/config/facility-config";
import { makeObservable, observable } from "mobx";

export class AppStore {
    _appName: string = "WMN Doctors";
    _logoPath: string = "https://ik.imagekit.io/raghu/wmn-logo_G38e_vT80.png";
    _slogan: string = "Your trusted healthcare management solution";

    constructor() {
        this._appName = facilityConfig.brandLogoName;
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