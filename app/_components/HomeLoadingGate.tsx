
"use client"

import type { ReactNode } from "react"
import { useHeaderReady } from "./HeaderReadyProvider"

function HomeSkeleton() {
    return (
        <main className="flex-1 flex flex-col gap-8 p-2 animate-pulse">
            {/* Hero section */}
            <section className="flex flex-col bg-gray-200 rounded-b-2xl p-4 items-center justify-center gap-5 min-h-48">
                <div className="h-12 w-64 bg-gray-300 rounded" />

                <div className="flex flex-col items-center gap-3 w-full">
                    <div className="h-5 w-3/4 max-w-xl bg-gray-300 rounded" />
                    <div className="h-5 w-5/6 max-w-2xl bg-gray-300 rounded" />
                </div>
            </section>

            {/* Features section */}
            <section className="flex flex-col items-center gap-6">
                <div className="h-9 w-3/4 max-w-2xl bg-gray-200 rounded" />

                <div className="flex flex-col mt-4 gap-5 w-full">
                    {/* Create Projects */}
                    <div className="mx-auto w-full max-w-4xl h-64 bg-gray-200 rounded-2xl border-2 border-gray-300 p-4">
                        <div className="h-full w-full bg-gray-300 rounded-xl" />
                    </div>

                    {/* Language Libraries */}
                    <div className="mx-auto w-full max-w-4xl h-64 bg-gray-200 rounded-2xl border-2 border-gray-300 p-4">
                        <div className="h-full w-full bg-gray-300 rounded-xl" />
                    </div>

                    {/* Translation Community */}
                    <div className="mx-auto w-full max-w-4xl h-64 bg-gray-200 rounded-2xl border-2 border-gray-300 p-4">
                        <div className="h-full w-full bg-gray-300 rounded-xl" />
                    </div>
                </div>

                {/* Register button */}
                <div className="h-14 w-40 bg-gray-300 rounded-2xl mt-2 mb-10" />
            </section>
        </main>
    )
}

export default function HomeLoadingGate({
    children,
}: {
    children: ReactNode
}) {
    const { headerReady } = useHeaderReady()

    if (!headerReady) {
        return <HomeSkeleton />
    }

    return <>{children}</>
}
