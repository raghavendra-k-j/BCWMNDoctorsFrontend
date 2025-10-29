import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { WebPage } from "../models/web-page";

const SAMPLE_WEBPAGE_JSON = {
    id: 1,
    slug: "sample-page",
    createdAt: "2023-01-01T00:00:00Z",
    creator: { id: 1, email: "admin@example.com", firstName: "Admin", lastName: "User" },
    updatedAt: "2023-01-01T00:00:00Z",
    updater: { id: 1, email: "admin@example.com", firstName: "Admin", lastName: "User" },
    title: "Sample Page",
    subtitle: "A sample webpage",
    content: "This is sample content."
};

const SAMPLE_WEBPAGE = WebPage.fromJson(SAMPLE_WEBPAGE_JSON);

export async function getWebpageBySlug(slug: string): Promise<ResEither<AppError, WebPage>> {
    try {
        await new Promise(resolve => setTimeout(resolve, 500));
        if (slug === SAMPLE_WEBPAGE.slug) {
            return ResEither.data(SAMPLE_WEBPAGE);
        }
        else {
            throw new Error("Webpage not found");
        }
    }
    catch (error) {
        const appError = AppError.fromAny(error);
        return Promise.resolve(ResEither.error(appError));
    }
}