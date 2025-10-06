import React from "react";
import { ArrowLeft, Calendar } from "lucide-react";
import { Button } from "@/ui/components/button";

interface AppointmentHeaderProps {
    title: string;
    subtitle?: string;
    onBack?: () => void;
}

export function AppointmentHeader({ title, subtitle, onBack }: AppointmentHeaderProps) {
    return (
        <div className="bg-surface border-b border-secondary px-6 py-4">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center gap-4 mb-2">
                    {onBack && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onBack}
                            className="flex items-center gap-2"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Back
                        </Button>
                    )}
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <Calendar className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-strong">{title}</h1>
                            {subtitle && (
                                <p className="text-sm text-secondary">{subtitle}</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}