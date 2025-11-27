

export function PostSessionView() {
    return (
        <div className="flex flex-col flex-1 h-full items-center justify-center bg-neutral-900 text-white p-4">
            <div className="text-center space-y-4 animate-in fade-in zoom-in duration-500">
                <h2 className="text-3xl font-bold text-neutral-200">Meeting Ended</h2>
                <p className="text-neutral-400">You have left the consultation.</p>
                <button
                    onClick={() => window.close()}
                    className="mt-8 px-6 py-2 rounded-full bg-neutral-800 hover:bg-neutral-700 text-sm font-medium transition-colors"
                >
                    Close Window
                </button>
            </div>
        </div>
    );
}
