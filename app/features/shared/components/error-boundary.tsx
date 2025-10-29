import { isRouteErrorResponse } from "react-router";
import { AlertCircle, Copy, ChevronDown } from "lucide-react";
import { Link } from "react-router";
import { useState } from "react";
import { Button } from "@/ui/components/button/button";

interface ErrorBoundaryProps {
    error: unknown;
}

export function ErrorBoundary({ error }: ErrorBoundaryProps) {
    const [showDetails, setShowDetails] = useState(false);
    const [copied, setCopied] = useState(false);

    let title = "Something went wrong";
    let userMessage = "Please refresh this page or go back to home page.";
    let technicalMessage = "";
    let statusCode: number | null = null;
    let stack: string | undefined;

    if (isRouteErrorResponse(error)) {
        statusCode = error.status;
        if (error.status === 404) {
            title = "Page not found";
            userMessage = "This page does not exist. Please check the link or go to home page.";
            technicalMessage = "404 - Page Not Found";
        } else if (error.status === 403) {
            title = "Cannot open this page";
            userMessage = "You do not have permission to view this page. Contact support if needed.";
            technicalMessage = "403 - Forbidden";
        } else if (error.status === 500) {
            title = "Server problem";
            userMessage = "Something is not working. Please wait 5 minutes and try again.";
            technicalMessage = "500 - Internal Server Error";
        } else {
            title = "Something went wrong";
            userMessage = "Please refresh this page and try again.";
            technicalMessage = `Error ${error.status}: ${error.statusText || 'Unknown error'}`;
        }
    } else if (error instanceof Error) {
        technicalMessage = error.message;
        stack = error.stack;
    }

    const copyErrorDetails = async () => {
        const errorText = `${title}\n${userMessage}${statusCode ? `\nError Code: ${statusCode}` : ''}${technicalMessage ? `\n\nTechnical Details:\n${technicalMessage}` : ''}${stack ? `\n\nStack Trace:\n${stack}` : ''}`;
        try {
            await navigator.clipboard.writeText(errorText);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const isDev = import.meta.env.DEV;
    const hasDetails = isDev && (stack || statusCode || technicalMessage);

    return (
        <div className="flex flex-col h-screen bg-background overflow-hidden">
            <div className="flex-1 overflow-y-auto">
                <div className="flex flex-col items-center justify-center min-h-full px-4 text-center py-8">
                    <div className="mb-8 w-full max-w-lg">
                        <AlertCircle className="h-16 w-16 text-secondary mx-auto mb-6" strokeWidth={1.5} />
                        <h1 className="text-2xl font-bold text-strong mb-4">{title}</h1>
                        <p className="text-base text-secondary mb-8 max-w-md mx-auto leading-relaxed">
                            {userMessage}
                        </p>
                        <div className="flex justify-center">
                            <Link to="/">
                                <Button>Go to home page</Button>
                            </Link>
                        </div>

                        {hasDetails && (
                            <div className="mt-8">
                                <button
                                    onClick={() => setShowDetails(!showDetails)}
                                    className="text-primary hover:text-primary-700 text-sm font-medium transition-colors inline-flex items-center gap-1"
                                >
                                    <span>{showDetails ? 'Hide' : 'Show'} technical details</span>
                                    <ChevronDown
                                        size={14}
                                        className={`transition-transform duration-200 ${showDetails ? 'rotate-180' : ''}`}
                                    />
                                </button>

                                {showDetails && (
                                    <div className="mt-6 text-left max-w-2xl mx-auto">
                                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-default">
                                            <span className="text-sm font-medium text-strong">
                                                Technical Information
                                            </span>
                                            <Button
                                                onClick={copyErrorDetails}
                                                variant="ghost"
                                                size="sm"
                                                className="text-primary hover:text-primary-700"
                                            >
                                                <Copy size={14} />
                                                {copied ? 'Copied!' : 'Copy'}
                                            </Button>
                                        </div>

                                        <div className="space-y-6">
                                            {technicalMessage && (
                                                <div>
                                                    <div className="text-xs font-medium text-tertiary uppercase tracking-wide mb-2">
                                                        Error Details
                                                    </div>
                                                    <div className="text-sm text-default font-mono bg-surface px-4 py-3 rounded border border-default">
                                                        {technicalMessage}
                                                    </div>
                                                </div>
                                            )}

                                            {statusCode && (
                                                <div>
                                                    <div className="text-xs font-medium text-tertiary uppercase tracking-wide mb-2">
                                                        Error Code
                                                    </div>
                                                    <div className="text-sm text-default font-mono bg-surface px-4 py-3 rounded border border-default">
                                                        {statusCode}
                                                    </div>
                                                </div>
                                            )}

                                            {stack && (
                                                <div>
                                                    <div className="text-xs font-medium text-tertiary uppercase tracking-wide mb-2">
                                                        Stack Trace
                                                    </div>
                                                    <div className="bg-surface border border-default rounded overflow-hidden">
                                                        <pre className="p-4 text-xs text-default font-mono overflow-x-auto leading-relaxed whitespace-pre-wrap break-all">
                                                            {stack}
                                                        </pre>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
