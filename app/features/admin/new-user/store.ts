import type { NavigateFunction } from "react-router";

export class AdminNewUserStore {
    navigate: NavigateFunction;

    constructor({ navigate }: { navigate: NavigateFunction }) {
        this.navigate = navigate;
    }
}