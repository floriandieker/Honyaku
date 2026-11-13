
import Link from "next/link"
import LanguageBadges, { getProjectLanguages } from "@/app/_components/LanguageBadges"
import { ImageIcon } from "lucide-react"
import ImageWithPlaceholder from "@/app/_components/ImageWithPlaceholder"
import { Suspense } from "react"
import { verifySession } from "@/lib/session"
import { prisma } from "@/lib/prisma"
import { ProjectVisibility } from "@/app/generated/prisma/client"

function DiscoverSkeleton() {
    return (
        <main className="flex-1 flex flex-col p-4 gap-4 animate-pulse">
            <div className="h-8 w-64 bg-gray-200 rounded" />

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {Array.from({ length: 5 }).map((_, index) => (
                    <div key={index} className="flex flex-col gap-2">
                        <div className="w-full aspect-[210/297] bg-gray-200 rounded-lg" />
                        <div className="h-5 w-3/4 bg-gray-200 rounded" />
                        <div className="h-4 w-16 bg-gray-200 rounded" />
                    </div>
                ))}
            </div>
        </main>
    )
}

export default function DiscoverProjects() {
    return (
        <Suspense fallback={<DiscoverSkeleton />}>
            <DiscoverProjectsContent />
        </Suspense>
    )
}

async function DiscoverProjectsContent() {
    const session = await verifySession()

    if (!session?.userId) {
        return (
            <main className="flex-1 flex flex-col p-4 gap-4">
                <h1 className="text-2xl font-bold">Discover community projects</h1>

                <div className="flex flex-col gap-1">
                    <p>You need to login to enter this page.</p>

                    <div className="flex gap-1">
                        <Link href="/login" className="text-green-600 hover:underline">
                            Login
                        </Link>
                        <span>or</span>
                        <Link href="/register" className="text-green-600 hover:underline">
                            Register
                        </Link>
                    </div>
                </div>
            </main>
        )
    }

    const projects = await prisma.project.findMany({
        where: {
            visibility: ProjectVisibility.PUBLIC,
            createdBy: { not: session.userId },
        },
        orderBy: { createdAt: "desc" },
        include: {
            pages: {
                select: {
                    translations: {
                        where: { translatedText: { not: "" } },
                        select: { language: true },
                    },
                },
            },
        },
    })

    return (
        <main className="flex-1 flex flex-col p-4 gap-4">
            <div className="flex flex-col gap-2">

                <h1 className="text-2xl font-bold">
                    Discover community projects
                </h1>

                <p className="text-gray-600">
                    Explore public translation projects from the community.
                </p>
            </div>

            {projects.length === 0 ? (
                <p className="text-gray-500">
                    No public projects available yet.
                </p>
            ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                    {projects.map((project) => (
                        <div key={project.id} className="flex flex-col gap-2">
                            <Link
                                href={`/projects/${project.number}`}
                                className="group flex flex-col gap-2"
                            >
                                <div className="relative w-full aspect-[210/297] border-2 rounded-lg overflow-hidden bg-gray-100">
                                    {project.coverImageUrl ? (
                                        <ImageWithPlaceholder
                                            src={`/api/page-image?pathname=${encodeURIComponent(project.coverImageUrl)}`}
                                            wrapperClassName="w-full h-full"
                                            className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                                            placeholder={<ImageIcon size={40} />}
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-500">
                                            No preview available
                                        </div>
                                    )}
                                </div>

                                <h2 className="font-bold truncate">
                                    {project.projectName}
                                </h2>
                            </Link>

                            <span className="text-sm text-gray-500">
                                Public
                            </span>

                            <LanguageBadges
                                projectNumber={project.number}
                                originalLanguage={project.originalLanguage}
                                languages={getProjectLanguages(project)}
                            />

                            <Link
                                href={`/projects/${project.number}`}
                                className="border border-gray-300 text-gray-700 px-3 py-1 rounded-lg hover:bg-gray-100 text-sm w-fit cursor-pointer"
                            >
                                Read
                            </Link>
                        </div>
                    ))}
                </div>
            )}
        </main>
    )
}
