import React, { useEffect, useRef } from "react";

interface DomElementRendererProps {
    element: HTMLElement;
    className?: string;
    id?: string;
}

export function DomElementRenderer({ element, className, id }: DomElementRendererProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const container = containerRef.current;
        if (!container || !element) return;

        element.style.display = 'block';
        element.style.width = '100%';
        element.style.height = '100%';

        container.appendChild(element);
        return () => {
            if (container.contains(element)) {
                container.removeChild(element);
            }
        };
    }, [element]);
    return <div ref={containerRef} className={className} id={id} />;
};
