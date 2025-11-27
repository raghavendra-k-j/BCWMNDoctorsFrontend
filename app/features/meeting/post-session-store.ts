import { makeAutoObservable } from "mobx";

export class PostSessionStore {
    constructor() {
        makeAutoObservable(this);
    }
}
