import { observer } from "mobx-react-lite";
import { useState } from "react";
import type { OverviewSectionData } from "../store";

interface SummaryCardProps {
    data: OverviewSectionData;
    onShowAll: () => void;
}

export const SummaryCard = observer(({ data, onShowAll }: SummaryCardProps) => {
    const { title, icon, count, lastUpdated, hasRisk, items, color } = data;

    // Color configurations
    const colorConfig = {
        yellow: {
            bg: "bg-orange-50",
            border: "border-orange-200",
            text: "text-orange-900",
            badge: "bg-orange-100 text-orange-800",
            button: "text-orange-600 hover:text-orange-700 hover:bg-orange-50"
        },
        blue: {
            bg: "bg-blue-50",
            border: "border-blue-200",
            text: "text-blue-900",
            badge: "bg-blue-100 text-blue-800",
            button: "text-blue-600 hover:text-blue-700 hover:bg-blue-50"
        },
        purple: {
            bg: "bg-purple-50",
            border: "border-purple-200",
            text: "text-purple-900",
            badge: "bg-purple-100 text-purple-800",
            button: "text-purple-600 hover:text-purple-700 hover:bg-purple-50"
        },
        pink: {
            bg: "bg-pink-50",
            border: "border-pink-200",
            text: "text-pink-900",
            badge: "bg-pink-100 text-pink-800",
            button: "text-pink-600 hover:text-pink-700 hover:bg-pink-50"
        },
        teal: {
            bg: "bg-teal-50",
            border: "border-teal-200",
            text: "text-teal-900",
            badge: "bg-teal-100 text-teal-800",
            button: "text-teal-600 hover:text-teal-700 hover:bg-teal-50"
        },
        red: {
            bg: "bg-red-50",
            border: "border-red-200",
            text: "text-red-900",
            badge: "bg-red-100 text-red-800",
            button: "text-red-600 hover:text-red-700 hover:bg-red-50"
        }
    };

    const colors = colorConfig[color as keyof typeof colorConfig] || colorConfig.blue;

    // Icon components
    const getIcon = () => {
        switch (icon) {
            case "clock":
                return (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd"/>
                    </svg>
                );
            case "scissors":
                return (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M9 3L5 6.99h3V14h2V6.99h3L9 3zM16 17.01V10h-2v7.01h-3L15 21l4-3.99h-3z"/>
                    </svg>
                );
            case "family":
                return (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"/>
                    </svg>
                );
            case "person":
                return (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"/>
                    </svg>
                );
            case "pill":
                return (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V4a2 2 0 00-2-2H6zm1 2a1 1 0 000 2h6a1 1 0 100-2H7zm6 7a1 1 0 011 1v3a1 1 0 11-2 0v-3a1 1 0 011-1zm-3 3a1 1 0 100 2h.01a1 1 0 100-2H10zm-4 1a1 1 0 011-1h.01a1 1 0 110 2H7a1 1 0 01-1-1zm1-4a1 1 0 100 2h.01a1 1 0 100-2H7zm2 1a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1zm4-4a1 1 0 100 2h.01a1 1 0 100-2H13zM9 9a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1zM7 8a1 1 0 000 2h.01a1 1 0 000-2H7z" clipRule="evenodd"/>
                    </svg>
                );
            case "alert":
                return (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                    </svg>
                );
            default:
                return null;
        }
    };

    // Format date
    const formatDate = (date: Date | null) => {
        if (!date) return "Never updated";
        return date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    // If no data
    if (count === 0) {
        return (
            <div className={`${colors.bg} ${colors.border} border rounded-lg p-4`}>
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <div className={colors.text}>
                            {getIcon()}
                        </div>
                        <h3 className={`font-semibold text-sm ${colors.text}`}>{title}</h3>
                    </div>
                    <span className={`text-xs ${colors.text} opacity-60`}>
                        {formatDate(lastUpdated)}
                    </span>
                </div>
                <p className="text-sm text-gray-500 italic">No records</p>
            </div>
        );
    }

    return (
        <div className={`${colors.bg} ${colors.border} border rounded-lg p-4 relative ${hasRisk ? 'ring-2 ring-red-400' : ''}`}>
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <div className={colors.text}>
                        {getIcon()}
                    </div>
                    <h3 className={`font-semibold text-sm ${colors.text}`}>{title}</h3>
                    <span className={`${colors.badge} px-2 py-0.5 rounded text-xs font-medium`}>
                        {count}
                    </span>
                </div>
                
                {/* Risk Badge */}
                {hasRisk && (
                    <span className="px-2 py-0.5 bg-red-100 text-red-700 text-xs font-bold rounded uppercase flex items-center gap-1">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                        </svg>
                        Risk
                    </span>
                )}
            </div>

            {/* Last Updated */}
            <div className="mb-3">
                <p className="text-xs text-gray-600">
                    Last updated: <span className="font-medium">{formatDate(lastUpdated)}</span>
                </p>
            </div>

            {/* Items Preview (max 3) */}
            <div className="space-y-1 mb-3">
                {items.slice(0, 3).map((item, index) => (
                    <div key={index} className="flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full ${colors.badge}`}></div>
                        <span className="text-sm text-gray-700 truncate">{item}</span>
                    </div>
                ))}
                {items.length > 3 && (
                    <p className="text-xs text-gray-500 italic ml-3.5">
                        +{items.length - 3} more...
                    </p>
                )}
            </div>

            {/* Show All Button */}
            <button
                onClick={onShowAll}
                className={`w-full py-2 rounded font-medium text-sm transition-colors ${colors.button} border ${colors.border}`}
            >
                Show All
            </button>
        </div>
    );
});