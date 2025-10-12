import { makeObservable, observable, action } from "mobx";

export class DesignStore {
    useSurfaceBg = false;

    constructor() {
        makeObservable(this, {
            useSurfaceBg: observable,
            toggleBackground: action,
        });
    }

    toggleBackground = () => {
        this.useSurfaceBg = !this.useSurfaceBg;
    };
}