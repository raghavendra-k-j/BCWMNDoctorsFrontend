import { AdminActor } from "@/domain/common/models/actor";

interface PageCardProps {
    title: string;
    subtitle?: string | null;
    creator: AdminActor;
    createdAt: Date;
    updater: AdminActor;
    updatedAt: Date;
    content: string;
}

export function PageCard({
    title,
    subtitle,
    content
}: PageCardProps) {
    return (
        <div className="max-w-4xl mx-auto bg-surface border border-default rounded-lg shadow-sm">
            <article className="p-6 md:p-10">
                <header className="mb-8 pb-6 border-b border-secondary">
                    <h1 className="text-3xl md:text-4xl font-bold text-strong mb-3 leading-tight">
                        {title}
                    </h1>
                    {subtitle && subtitle.trim() && (
                        <p className="text-lg-p text-secondary leading-relaxed mt-3">
                            {subtitle}
                        </p>
                    )}
                </header>

                <div
                    className="prose prose-lg max-w-none text-default 
                    prose-headings:text-strong prose-headings:font-semibold prose-headings:mb-4 prose-headings:mt-8
                    prose-h1:text-3xl prose-h2:text-2xl prose-h3:text-xl prose-h4:text-lg
                    prose-p:text-base-p prose-p:leading-relaxed prose-p:mb-4
                    prose-a:text-primary-600 prose-a:no-underline prose-a:hover:text-primary-700 prose-a:hover:underline prose-a:transition-colors
                    prose-strong:text-strong prose-strong:font-semibold
                    prose-ul:text-base-p prose-ul:my-4 prose-ul:space-y-2
                    prose-ol:text-base-p prose-ol:my-4 prose-ol:space-y-2
                    prose-li:text-base-p prose-li:leading-relaxed
                    prose-blockquote:border-l-4 prose-blockquote:border-primary-400 prose-blockquote:pl-4 prose-blockquote:italic prose-blockquote:text-secondary
                    prose-code:text-sm prose-code:bg-neutral-100 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:text-primary-700
                    prose-pre:bg-neutral-100 prose-pre:border prose-pre:border-default prose-pre:rounded-lg prose-pre:p-4
                    prose-img:rounded-lg prose-img:shadow-sm prose-img:my-6
                    prose-hr:border-default prose-hr:my-8"
                    dangerouslySetInnerHTML={{ __html: content }}
                />
            </article>
        </div>
    );
}