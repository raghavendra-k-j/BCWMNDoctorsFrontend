import { WebPage } from "@/domain/site/models/web-page";
import type { Route } from "./+types/page";
import { promises as fs } from "fs";
import * as path from "path";
import { SiteFooter } from "../shared/components/site-footer";
import { PageCard } from "./page-card";

export async function loader({ params }: Route.LoaderArgs) {
    const slug = params.slug;
    if (!slug || slug.trim() === "" || typeof slug !== "string") {
        throw new Error("Slug parameter is required");
    }

    try {
        const publicDir = path.join(process.cwd(), "public");
        const [metadataPath, contentPath] = [
            path.join(publicDir, "webpages", `${slug}.json`),
            path.join(publicDir, "webpages", `${slug}.html.txt`)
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

        return {
            webpage
        };
    } catch (error) {
        console.error('Webpage loading error:', error);
        throw new Error(`Failed to load webpage: ${slug}`);
    }
}

export default function WebpagePage({ loaderData }: Route.ComponentProps) {
    const { webpage } = loaderData;

    return (
        <div className="flex flex-col h-screen bg-background overflow-hidden">
            <div className="flex-1 overflow-y-auto pt-28 md:pt-20" data-scrollable="true">
                <div className="container mx-auto px-4 py-8">
                    <PageCard
                        title={webpage.title}
                        subtitle={webpage.subtitle}
                        creator={webpage.creator}
                        createdAt={webpage.createdAt}
                        updater={webpage.updater}
                        updatedAt={webpage.updatedAt}
                        content={webpage.content}
                    />
                </div>
                <SiteFooter />
            </div>
        </div>
    );
}