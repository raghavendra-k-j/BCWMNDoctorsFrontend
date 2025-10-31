import type { JsonObject } from "@/core/types/json";
import { AdminActor } from "../../common/models/actor";

export class WebPage {
    id: number;
    slug: string;
    createdAt: Date;
    creator: AdminActor;
    updatedAt: Date;
    updater: AdminActor;
    title: string;
    subtitle: string | null;
    content: string;

    constructor({
        id,
        slug,
        createdAt,
        creator,
        updatedAt,
        updater,
        title,
        subtitle,
        content
    }: {
        id: number;
        slug: string;
        createdAt: Date;
        creator: AdminActor;
        updatedAt: Date;
        updater: AdminActor;
        title: string;
        subtitle: string | null;
        content: string;
    }) {
        this.id = id;
        this.slug = slug;
        this.createdAt = createdAt;
        this.creator = creator;
        this.updatedAt = updatedAt;
        this.updater = updater;
        this.title = title;
        this.subtitle = subtitle;
        this.content = content;
    }

    static fromJson(json: JsonObject): WebPage {
        return new WebPage({
            id: json.id as number,
            slug: json.slug,
            createdAt: new Date(json.createdAt),
            creator: AdminActor.fromJson(json.creator),
            updatedAt: new Date(json.updatedAt),
            updater: AdminActor.fromJson(json.updater),
            title: json.title,
            subtitle: json.subtitle ?? null,
            content: json.content,
        });
    }
}