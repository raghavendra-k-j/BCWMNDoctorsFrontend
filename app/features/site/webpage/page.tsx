import { useRef, useEffect } from "react";
import { useParams } from "react-router";
import { WebpageContext, useWebpageStore } from "./context";
import { WebpageStore } from "./store";

export default function WebpagePage() {
    const storeRef = useRef<WebpageStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new WebpageStore();
    }

    return (
        <WebpageContext.Provider value={storeRef.current}>
            <WebpagePageInner />
        </WebpageContext.Provider>
    );
}

function WebpagePageInner() {
    const store = useWebpageStore();
    const { slug } = useParams();

    useEffect(() => {
        if (slug) {
            store.loadWebpage(slug);
        }
    }, [slug, store]);

    return (
        <div>
            <h1>Webpage Page</h1>
            {store.isLoading && <p>Loading...</p>}
            {store.error && <p>Error: {store.error}</p>}
            {store.webpage && (
                <div>
                    <h2>{store.webpage.title}</h2>
                    {store.webpage.subtitle && <h3>{store.webpage.subtitle}</h3>}
                    <p>{store.webpage.content}</p>
                </div>
            )}
        </div>
    );
}