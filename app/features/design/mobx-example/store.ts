import { makeObservable, observable, action, computed } from "mobx";

export class MobXExampleStore {
    // observable: reactive property
    count = 0;

    // observable.ref: non-reactive reference, only triggers when the reference changes
    refValue = { name: "initial ref" };

    // observable.shallow: observes the array itself, not its contents
    shallowArray = [{ id: 1, value: "item1" }];

    constructor() {
        makeObservable(this, {
            count: observable,
            refValue: observable.ref,
            shallowArray: observable.shallow,
            increment: action,
            boundIncrement: action.bound,
            doubleCount: computed,
            updateRef: action,
            updateShallowItem: action,
            addToShallowArray: action,
        });
    }

    // action: modifies observables
    increment() {
        this.count++;
    }

    // action.bound: bound to the instance
    boundIncrement() {
        this.count += 10;
    }

    // computed: derived value
    get doubleCount() {
        return this.count * 2;
    }

    // Action to update ref value (changes reference)
    updateRef() {
        this.refValue = { name: `updated ref ${Date.now()}` };
    }

    // Action to update shallow array item (won't trigger re-render)
    updateShallowItem() {
        if (this.shallowArray.length > 0) {
            this.shallowArray[0].value = `updated ${Date.now()}`;
        }
    }

    // Action to add to shallow array (will trigger re-render)
    addToShallowArray() {
        this.shallowArray.push({ id: this.shallowArray.length + 1, value: `item${this.shallowArray.length + 1}` });
    }
}