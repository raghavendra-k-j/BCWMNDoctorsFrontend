import { ChevronUp } from "lucide-react";
import { useEffect, useState } from "react";

export function ScrollToTop() {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const toggleVisibility = () => {
            // Check window scroll
            const windowScrolled = document.documentElement.scrollTop || document.body.scrollTop;

            // Check scrollable containers
            const scrollableContainer = document.querySelector('[data-scrollable="true"]') as HTMLElement;
            const containerScrolled = scrollableContainer ? scrollableContainer.scrollTop > 500 : false;

            if (windowScrolled > 500 || containerScrolled) {
                setIsVisible(true);
            } else {
                setIsVisible(false);
            }
        };

        // Listen to window scroll
        window.addEventListener("scroll", toggleVisibility, { passive: true });

        // Listen to scrollable container scroll
        const scrollableContainer = document.querySelector('[data-scrollable="true"]');
        if (scrollableContainer) {
            scrollableContainer.addEventListener("scroll", toggleVisibility, { passive: true });
        }

        // Check initial scroll position
        toggleVisibility();

        return () => {
            window.removeEventListener("scroll", toggleVisibility);
            if (scrollableContainer) {
                scrollableContainer.removeEventListener("scroll", toggleVisibility);
            }
        };
    }, []);

    const scrollToTop = () => {
        // Scroll window to top
        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });

        // Scroll container to top
        const scrollableContainer = document.querySelector('[data-scrollable="true"]') as HTMLElement;
        if (scrollableContainer) {
            scrollableContainer.scrollTo({
                top: 0,
                behavior: "smooth",
            });
        }
    };

    if (!isVisible) {
        return null;
    }

    return (
        <button
            onClick={scrollToTop}
            className="fixed bottom-6 right-6 z-[100] bg-primary hover:bg-primary-700 text-on-primary rounded-full p-3 shadow-lg transition-all duration-300 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2"
            aria-label="Scroll to top"
        >
            <ChevronUp size={20} />
        </button>
    );
}