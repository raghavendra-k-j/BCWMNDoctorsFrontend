"use client"

import React, { createContext, useContext } from "react"

const PortalContainerContext = createContext<HTMLElement | null>(null)

export const usePortalContainer = () => useContext(PortalContainerContext)

export const PortalContainerProvider = ({
    container,
    children,
}: {
    container: HTMLElement | null
    children: React.ReactNode
}) => {
    return (
        <PortalContainerContext.Provider value={container}>
            {children}
        </PortalContainerContext.Provider>
    )
}
