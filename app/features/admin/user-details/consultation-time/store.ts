import type { StaffId } from "@/domain/common/types/staff-id";
import { makeObservable, observable, runInAction } from "mobx";
import { ConsultationTimeTabs, type ConsulationTimeTabItem } from "./tabs";

type ConsultationTimeStoreProps = {
    userId: StaffId;
}

export class ConsultationTimeStore {

    public readonly userId: StaffId;
    currentTab: ConsulationTimeTabItem;

    constructor(props: ConsultationTimeStoreProps) {
        this.userId = props.userId;
        this.currentTab = ConsultationTimeTabs.AVAILABILITY;
        makeObservable(this, {
            currentTab: observable.ref,
        });
    }

    changeTab(value: string) {
        const tab = Object.values(ConsultationTimeTabs).find(t => t.value === value);
        if (!tab) return;
        runInAction(() => {
            this.currentTab = tab;
        });
    }


}
