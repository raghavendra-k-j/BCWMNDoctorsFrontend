import { useState } from "react";

const ALL_ACCORDION_KEYS = [
    "profile",
    "obs",
    "past_medical",
    "surgical",
    "family",
    "personal",
    "allergies",
    "visit",
] as const;

export type AccordionKey = (typeof ALL_ACCORDION_KEYS)[number];

export function useAccordion() {
    const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>(
        Object.fromEntries(ALL_ACCORDION_KEYS.map((k) => [k, true]))
    );

    const allExpanded = ALL_ACCORDION_KEYS.every((k) => expandedItems[k]);

    const toggleItem = (key: string) => {
        setExpandedItems((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const toggleAll = () => {
        const next = !allExpanded;
        setExpandedItems(Object.fromEntries(ALL_ACCORDION_KEYS.map((k) => [k, next])));
    };

    return { expandedItems, allExpanded, toggleItem, toggleAll };
}