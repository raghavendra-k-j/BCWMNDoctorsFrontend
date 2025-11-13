import type { JsonObject } from "@/core/types/json";
import { StaffActor } from "../../common/models/staff-actor";

export class WebPage {
    id: number;
    slug: string;
    createdAt: Date;
    creator: StaffActor;
    updatedAt: Date;
    updater: StaffActor;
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
        creator: StaffActor;
        updatedAt: Date;
        updater: StaffActor;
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
            creator: StaffActor.fromJson(json.creator),
            updatedAt: new Date(json.updatedAt),
            updater: StaffActor.fromJson(json.updater),
            title: json.title,
            subtitle: json.subtitle ?? null,
            content: json.content,
        });
    }
}