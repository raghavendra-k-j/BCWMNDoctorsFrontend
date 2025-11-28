export function PostSessionView() {
    return (
        <div>
            <div>
                <div>
                    <h2>Meeting Ended</h2>
                    <p>You have left the consultation.</p>
                </div>

                <button onClick={() => window.close()}>
                    Close Window
                </button>
            </div>
        </div>
    );
}
