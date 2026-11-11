
"use client"

import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react"

type HeaderReadyContextType = {
    headerReady: boolean
    setHeaderReady: (ready: boolean) => void
}

const HeaderReadyContext = createContext<HeaderReadyContextType | null>(null)

export function HeaderReadyProvider({
    children,
}: {
    children: ReactNode
}) {
    const [headerReady, setHeaderReady] = useState(false)

    return (
        <HeaderReadyContext.Provider
            value={{ headerReady, setHeaderReady }}
        >
            {children}
        </HeaderReadyContext.Provider>
    )
}

export function useHeaderReady() {
    const context = useContext(HeaderReadyContext)

    if (!context) {
        throw new Error(
            "useHeaderReady must be used inside HeaderReadyProvider"
        )
    }

    return context
}

export function HeaderReadySignal() {
    const { setHeaderReady } = useHeaderReady()

    useEffect(() => {
        setHeaderReady(true)
    }, [setHeaderReady])

    return null
}
