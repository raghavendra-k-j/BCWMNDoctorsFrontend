

export function PostSessionView() {
    return (
        <div className="flex flex-col flex-1 h-full items-center justify-center bg-meeting-main text-stone-200 p-4">
            <div className="w-full max-w-md p-12 rounded-[2.5rem] bg-meeting-surface shadow-2xl border border-white/5 text-center space-y-8 animate-in fade-in zoom-in duration-500 ring-1 ring-white/5">
                <div className="space-y-2">
                    <h2 className="text-3xl font-bold text-white">Meeting Ended</h2>
                    <p className="text-stone-400">You have left the consultation.</p>
                </div>

                <button
                    onClick={() => window.close()}
                    className="w-full px-8 py-4 rounded-2xl bg-meeting-tile hover-bg-meeting-active text-stone-200 hover:text-white font-medium transition-all border border-white/5 shadow-lg"
                >
                    Close Window
                </button>
            </div>
        </div>
    );
}
