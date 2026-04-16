import { Button } from "@/ui/components/button/button";
import { AlertCircle, ChevronDown, Copy } from "lucide-react";
import { useState } from "react";
import { isRouteErrorResponse, Link } from "react-router";
import { FacilitySetupForm } from "@/features/shared/components/facility-setup";
import { NetworkOfflineError } from "@/core/error/network-offline-error";
import { OfflineErrorScreen } from "./offline-error-screen";

interface ErrorBoundaryProps {
    error: unknown;
    title?: string;
    userMessage?: string;
    technicalMessage?: string;
    statusCode?: number | null;
    stack?: string;
    showDetails?: boolean;
}

interface ErrorDisplayProps {
    title: string;
    userMessage: string;
    technicalMessage: string;
    statusCode: number | null;
    stack?: string;
    showDetails?: boolean;
}

/**
 * Renders the visual layout for error states, including title, message, and optional technical details.
 * It provides functionality to copy error details and toggle the visibility of technical information.
 */
function ErrorDisplay({
    title,
    userMessage,
    technicalMessage,
    statusCode,
    stack,
    showDetails: showDetailsDefault = false,
}: ErrorDisplayProps) {
    const [showDetails, setShowDetails] = useState(showDetailsDefault);
    const [copied, setCopied] = useState(false);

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
    );
}

/**
 * Acts as the presentational container that normalizes error props and renders the ErrorDisplay.
 * It handles logic for default messages if specific error details are missing.
 */
export function ErrorBoundary({
    error,
    title = "Something went wrong",
    userMessage = "Please refresh this page or go back to home page.",
    technicalMessage = "",
    statusCode = null,
    stack,
    showDetails: showDetailsDefault = false,
}: ErrorBoundaryProps) {
    // If error info is not passed, try to extract from error object like before
    let parsedTitle = title;
    let parsedUserMessage = userMessage;
    let parsedTechnicalMessage = technicalMessage;
    let parsedStatusCode: number | null = statusCode;
    let parsedStack: string | undefined = stack;

    if (isRouteErrorResponse(error) && !statusCode) {
        parsedStatusCode = error.status;
        if (error.status === 404) {
            parsedTitle = "Page not found";
            parsedUserMessage = "This page does not exist. Please check the link or go to home page.";
            parsedTechnicalMessage = "404 - Page Not Found";
        } else if (error.status === 403) {
            parsedTitle = "Cannot open this page";
            parsedUserMessage = "You do not have permission to view this page. Contact support if needed.";
            parsedTechnicalMessage = "403 - Forbidden";
        } else if (error.status === 500) {
            parsedTitle = "Server problem";
            parsedUserMessage = "Something is not working. Please wait 5 minutes and try again.";
            parsedTechnicalMessage = "500 - Internal Server Error";
        } else {
            parsedTitle = "Something went wrong";
            parsedUserMessage = "Please refresh this page and try again.";
            parsedTechnicalMessage = `Error ${error.status}: ${error.statusText || 'Unknown error'}`;
        }
    } else if (error instanceof Error && !stack) {
        parsedTechnicalMessage = error.message;
        parsedStack = error.stack;
    }

    return (
        <div className="flex flex-col h-screen bg-background overflow-hidden">
            <div className="flex-1 overflow-y-auto">
                <ErrorDisplay
                    title={parsedTitle}
                    userMessage={parsedUserMessage}
                    technicalMessage={parsedTechnicalMessage}
                    statusCode={parsedStatusCode}
                    stack={parsedStack}
                    showDetails={showDetailsDefault}
                />
            </div>
        </div>
    );
}

/**
 * The main entry point for catching route errors, integrating translation logic with the ErrorBoundary.
 * It interprets the error type (404, 403, 500) and supplies the appropriate localized strings.
 */
/* 
"unexpected": {
            "title": "Something Went Wrong",
            "description": "We're sorry, but an unexpected error occurred. Please try again or contact support if the problem persists."
        },
*/
export function AppErrorBoundary({ error }: { error: unknown }) {
    // Check for offline/network errors FIRST
    if (NetworkOfflineError.isOfflineError(error)) {
        return <OfflineErrorScreen />;
    }

    let title = "Something Went Wrong";
    let userMessage = "We're sorry, but an unexpected error occurred. Please try again or contact support if the problem persists.";
    let technicalMessage = "";
    let statusCode: number | null = null;
    let stack: string | undefined;
    let isFacilityNotConfigured = false;

    if (isRouteErrorResponse(error)) {
        statusCode = error.status;
        switch (error.status) {
            case 404:
                // Check for facility not configured based on the response data text
                if (typeof error.data === "string" && error.data.includes("Facility not configured")) {
                    isFacilityNotConfigured = true;
                } else {
                    title = "Page not found";
                    userMessage = "Page not found";
                    technicalMessage = "404 - Page Not Found";
                }
                break;
            case 403:
                title = "Forbidden";
                userMessage = "Forbidden";
                technicalMessage = "403 - Forbidden";
                break;
            case 500:
                title = "Server problem";
                userMessage = "Server problem";
                technicalMessage = "500 - Internal Server Error";
                break;
            default:
                technicalMessage = `Error ${error.status}: ${error.statusText || 'Unknown error'}`;
                break;
        }
    } else if (error instanceof Error) {
        technicalMessage = error.message;
        stack = error.stack;
    }

    // Show facility setup form when facility is not configured
    if (isFacilityNotConfigured) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-background">
                <div className="mb-6 text-center">
                    <AlertCircle className="h-12 w-12 text-secondary mx-auto mb-4" strokeWidth={1.5} />
                    <h1 className="text-xl font-bold text-strong mb-2">Facility not configured</h1>
                    <p className="text-sm text-secondary">Please set up your facility to continue</p>
                </div>
                <FacilitySetupForm />
            </div>
        );
    }

    return (
        <ErrorBoundary
            error={error}
            title={title}
            userMessage={userMessage}
            technicalMessage={technicalMessage}
            statusCode={statusCode}
            stack={stack}
            showDetails={import.meta.env.DEV}
        />
    );
}
