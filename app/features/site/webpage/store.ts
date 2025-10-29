import { makeObservable, observable, action } from "mobx";
import { ResEither } from "@/core/utils/res-either";
import { WebPage } from "@/domain/site/models/web-page";
import { getWebpageBySlug } from "@/domain/site/services/webpage-service";
import { DataState } from "@/ui/utils/data-state";

export class WebpageStore {

    webPageState: DataState<WebPage> = DataState.init();
    webpage: WebPage | null = null;
    isLoading = false;
    error: string | null = null;

    constructor() {
        makeObservable(this, {
            webpage: observable,
            isLoading: observable,
            error: observable,
            loadWebpage: action,
        });
    }

    async loadWebpage(slug: string) {
        this.isLoading = true;
        this.error = null;
        const result: ResEither<any, WebPage> = await getWebpageBySlug(slug);
        if (result.isError()) {
            this.error = result.getError().message;
        } else {
            this.webpage = result.getData();
        }
        this.isLoading = false;
    }
}