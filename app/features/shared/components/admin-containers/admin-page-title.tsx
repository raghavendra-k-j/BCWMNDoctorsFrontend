export function AdminPageTitle({ title, icon: Icon }: { title: string; icon: React.ComponentType<{ className?: string }> }) {
    return (
        <h1 className="text-base font-bold flex items-center gap-1 text-secondary">
            <Icon className="size-5 mr-2" />
            <span>{title}</span>
        </h1>
    );
}