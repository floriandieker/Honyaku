
export default function Loading() {
    return (
        <main className="flex-1 p-2 animate-pulse z-10">
            <div className="flex flex-col items-center justify-center w-full gap-2.5">

                {/* Project name */}
                <div className="flex items-center gap-2">
                    <div className="h-7 w-48 rounded bg-gray-300" />
                    <div className="h-5 w-5 rounded bg-gray-200" />
                </div>

                {/* Visibility and language */}
                <div className="flex items-center gap-2 p-4">
                    <div className="h-10 w-28 rounded bg-gray-200" />
                    <div className="h-10 w-32 rounded bg-gray-200" />
                </div>

                {/* Image upload and text fields */}
                <div className="flex gap-2.5 p-4">
                    <div className="w-160 h-150 rounded bg-gray-200" />

                    <div className="flex gap-2">
                        <div className="h-150 w-85 rounded bg-gray-200" />
                        <div className="h-150 w-85 rounded bg-gray-200" />
                    </div>
                </div>

                {/* Save and delete buttons */}
                <div className="flex gap-2">
                    <div className="h-10 w-24 rounded-lg bg-gray-300" />
                    <div className="h-10 w-24 rounded-lg bg-gray-300" />
                </div>

                {/* Saved pages */}
                <div className="flex flex-wrap w-full gap-4 mt-4">
                    {Array.from({ length: 4 }).map((_, index) => (
                        <div
                            key={index}
                            className="flex flex-col items-center gap-2 w-40"
                        >
                            <div className="w-full h-48 rounded bg-gray-200" />

                            <div className="h-5 w-20 rounded bg-gray-300" />

                            <div className="h-10 w-10 rounded-lg bg-gray-300" />
                        </div>
                    ))}
                </div>

                {/* Save changes */}
                <div className="h-10 w-28 rounded-lg bg-gray-300" />

            </div>
        </main>
    )
}
