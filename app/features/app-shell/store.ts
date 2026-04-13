import { facilityConfig } from "@/core/config/facility-config";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { makeObservable, observable } from "mobx";

export class AppStore {
    _appName!: string;
    _logoPath!: string;

    constructor() {
        this._appName = facilityConfig.brandName;
        this._logoPath = serverFileUrlSafe(facilityConfig.logo) || "https://ik.imagekit.io/raghu/wmn-logo_G38e_vT80.png";
        makeObservable(this, {
            _appName: observable,
            _logoPath: observable,
        });
    }

    get appName(): string {
        return this._appName;
    }

    get logoPath(): string {
        return this._logoPath;
    }
}