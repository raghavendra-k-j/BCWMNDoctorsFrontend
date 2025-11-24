import * as React from "react"

export function UnderDevelopmentBanner() {
    return (
        <div className="border-l-4 border-amber-900 bg-amber-50 p-3">
            <h3 className="text-amber-950 font-medium">Temporary Development Screen</h3>
            <p className="text-gray-700">You’re viewing an early prototype. Major updates and changes are expected, and this version is not final.</p>
        </div>
    )
}