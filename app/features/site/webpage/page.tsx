import { Skeleton } from "@/ui/components/skeleton";
import { cn } from "@/ui/utils/cn";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useParams } from "react-router";
import { SitePageError } from "../shared/components/site-page-error";
import { SiteScrollableContainer } from "../shared/components/site-scrollable-container";
import { useWebpageStore, WebpageContext, WebpageStore } from "./store";


export default function WebpagePage() {
    const params = useParams<{ slug: string }>();
    const slug = params.slug;
    if (!slug) {
        throw new Error("Webpage slug is required in the URL");
    }
    const storeRef = useRef<WebpageStore | null>(null);
    if (!storeRef.current || storeRef.current.slug !== slug) {
        storeRef.current = new WebpageStore({ slug: slug });
    }
    const store = storeRef.current;

    useEffect(() => {
        if (store.webPageState.isInit) {
            store.loadWebpage();
        }
    }, [store]);

    return (
        <WebpageContext.Provider value={store}>
            <SiteScrollableContainer>
                <Observer>
                    {() => {
                        if (store.webPageState.isLoading) {
                            return (<PageCardContainer className="p-4 lg:p-6">
                                <PageLoaderSkelton />
                            </PageCardContainer>);
                        }
                        else if (store.webPageState.isError) {
                            return (<SitePageError
                                appError={store.webPageState.error}
                                onRetry={() => store.loadWebpage()}
                            />);
                        }
                        else if (store.webPageState.isLoaded) {
                            return <PageContent />;
                        }
                        return null;
                    }}
                </Observer>
            </SiteScrollableContainer>
        </WebpageContext.Provider>
    );
}



export function PageContent() {
    const store = useWebpageStore();
    const webpage = store.webPageState.value;
    return (
        <>
            <header className="mb-8 pb-6 border-b border-secondary">
                <h1 className="text-2xl md:text-3xl font-bold text-strong leading-tight">
                    {webpage.title}
                </h1>
                {webpage.subtitle && webpage.subtitle.trim() && (
                    <p className="text-base text-secondary leading-relaxed">
                        {webpage.subtitle}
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
                dangerouslySetInnerHTML={{ __html: webpage.content }}
            />
        </>
    );
}



function PageCardContainer({ children, className }: { children: React.ReactNode, className?: string }) {
    return (<div className={cn("bg-surface shadow border border-default rounded max-w-7xl mx-auto my-4 my-lg-5", className)}>
        {children}
    </div>);
}


function PageLoaderSkelton() {
    return (
        <>
            <header className="mb-8 pb-6 border-b border-secondary">
                <Skeleton className="h-8 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
            </header>

            <div className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
            </div>
        </>
    );
}

