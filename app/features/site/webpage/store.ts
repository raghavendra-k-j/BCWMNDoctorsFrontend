import { AppError } from "@/core/error/app-error";
import { WebPage } from "@/domain/site/models/web-page";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import { promises as fs } from "fs";
import * as path from "path";

export type WebpageStoreProps = {
    slug: string;
}

export class WebpageStore {

    slug: string;
    webPageState: DataState<WebPage> = DataState.init();

    constructor({ slug }: WebpageStoreProps) {
        this.slug = slug;
        makeObservable(this, {
            webPageState: observable.ref,
        });
    }

    async loadWebpage() {
        try {
            runInAction(() => {
                this.webPageState = DataState.loading();
            });

            const publicDir = path.join(process.cwd(), "public");

            const [metadataPath, contentPath] = [
                path.join(publicDir, "webpages", `${this.slug}.json`),
                path.join(publicDir, "webpages", `${this.slug}.html.txt`)
            ];

            const [metadataContent, contentText] = await Promise.all([
                fs.readFile(metadataPath, "utf-8"),
                fs.readFile(contentPath, "utf-8")
            ]);

            const metadataJson = JSON.parse(metadataContent);
            const webpageData = {
                ...metadataJson,
                content: contentText.trim()
            };

            const webpage = WebPage.fromJson(webpageData);

            runInAction(() => {
                this.webPageState = DataState.data(webpage);
            });
        }
        catch (error) {
            console.error('Webpage loading error:', error);
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.webPageState = DataState.error(appError);
            });
        }
    }
}