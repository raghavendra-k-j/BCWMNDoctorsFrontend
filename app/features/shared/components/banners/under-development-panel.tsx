import * as React from "react"

export function UnderDevelopmentBanner() {
    return (
        <div className="border-l-4 border-amber-900 bg-amber-50 p-3">
            <h3 className="text-amber-950 font-medium">Under Development</h3>
            <p className="text-gray-700">The components on this screen are currently under development.</p>
        </div>
    )
}