
export default function Loading() {
    return (
        <main className="max-w-6xl mx-auto p-6 animate-pulse">

            {/* Project title */}
            <div className="mb-8">
                <div className="h-9 w-72 bg-gray-200 rounded-lg" />

                <div className="h-4 w-40 bg-gray-200 rounded mt-4" />
            </div>

            {/* Project viewer */}
            <div className="flex flex-col md:flex-row gap-8">

                {/* Page image */}
                <div className="w-full md:w-1/2">
                    <div className="aspect-[3/4] w-full bg-gray-200 rounded-lg" />
                </div>

                {/* Translation area */}
                <div className="w-full md:w-1/2 flex flex-col gap-5">

                    {/* Language buttons */}
                    <div className="flex gap-3">
                        <div className="h-9 w-24 bg-gray-200 rounded-lg" />
                        <div className="h-9 w-24 bg-gray-200 rounded-lg" />
                        <div className="h-9 w-24 bg-gray-200 rounded-lg" />
                    </div>

                    {/* Original text */}
                    <div className="space-y-3">
                        <div className="h-5 w-32 bg-gray-200 rounded" />
                        <div className="h-32 w-full bg-gray-200 rounded-lg" />
                    </div>

                    {/* Translation */}
                    <div className="space-y-3">
                        <div className="h-5 w-36 bg-gray-200 rounded" />
                        <div className="h-32 w-full bg-gray-200 rounded-lg" />
                    </div>

                </div>
            </div>

            {/* Comments */}
            <div className="mt-12 space-y-5">

                <div className="h-7 w-40 bg-gray-200 rounded" />

                <div className="h-24 w-full bg-gray-200 rounded-lg" />

                <div className="space-y-3">
                    <div className="h-5 w-32 bg-gray-200 rounded" />
                    <div className="h-16 w-full bg-gray-200 rounded-lg" />
                </div>

                <div className="space-y-3">
                    <div className="h-5 w-28 bg-gray-200 rounded" />
                    <div className="h-16 w-full bg-gray-200 rounded-lg" />
                </div>

            </div>

        </main>
    )
}
