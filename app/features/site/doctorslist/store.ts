import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";
import { action, makeObservable, observable, runInAction } from "mobx";


export type TodoItem = {
    userId: number;
    id: number;
    title: string;
    completed: boolean;
}


export async function loadList() {
    const response = await fetch("https://jsonplaceholder.typicode.com/todos");
    const data: TodoItem[] = await response.json();
    return data;
}

export class DoctorsListPageStore {

    userName: string = "Raghavendra K J";
    numberOfTabs: number = 3;
    title: string = "List of all doctors";
    todosState: DataState<TodoItem[]> = DataState.init();


    constructor() {
        makeObservable(this, {
            userName: observable.ref,
            todosState: observable.ref,
            changeUserName: action,
        });
    }

    changeUserName(newName: string) {
        this.userName = newName;
    }

    async loadDoctors() {
        try {
            runInAction(() => {
                this.todosState = DataState.loading();
            });
            const todos = await loadList();
            runInAction(() => {
                this.todosState = DataState.data(todos);
            });
        }
        catch (error) {
            logger.error("Failed to load doctors", error);
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.todosState = DataState.error(appError);
            });
        }
    }


}

