import { Component, type ReactNode } from 'react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: any) {
        console.error('Past History Error:', error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="flex items-center justify-center h-full p-6">
                    <div className="max-w-md w-full bg-red-50 border border-red-200 rounded-lg p-6">
                        <div className="flex items-start gap-3">
                            <svg className="w-6 h-6 text-red-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/>
                            </svg>
                            <div className="flex-1">
                                <h3 className="text-red-800 font-bold text-lg mb-2">
                                    Something went wrong
                                </h3>
                                <p className="text-red-700 text-sm mb-4">
                                    There was an error loading the Past History component. Please try refreshing the page.
                                </p>
                                {this.state.error && (
                                    <details className="text-xs text-red-600">
                                        <summary className="cursor-pointer font-medium mb-1">Error details</summary>
                                        <pre className="mt-2 p-2 bg-red-100 rounded overflow-auto">
                                            {this.state.error.message}
                                        </pre>
                                    </details>
                                )}
                                <button
                                    onClick={() => window.location.reload()}
                                    className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded font-medium transition-colors"
                                >
                                    Refresh Page
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}