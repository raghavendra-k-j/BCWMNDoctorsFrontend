export function SiteScrollableContainer({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex-1 overflow-y-auto pt-28 md:pt-20" data-scrollable="true">
            {children}
        </div>
    );
}