
import Link from "next/link"
import { Special_Elite } from "next/font/google"
import LanguageBadges, { getProjectLanguages } from "@/app/_components/LanguageBadges"
import { ImageIcon } from "lucide-react"
import ImageWithPlaceholder from "@/app/_components/ImageWithPlaceholder"
import { Suspense } from "react"
import { verifySession } from "@/lib/session"
import { prisma } from "@/lib/prisma"
import { ProjectVisibility } from "@/app/generated/prisma/client"
import ProjectCardEditor from "../ProjectCardEditor"

// Special Elite has a single weight (400)
const specialElite = Special_Elite({
    weight: "400",
    subsets: ["latin"],
})

function ProjectsSkeleton() {
    return (
        <main className="flex-1 flex flex-col items-center p-4 gap-4 animate-pulse">
            <div className="h-8 w-48 bg-gray-200 rounded" />

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 w-full max-w-7xl mt-6">
                {Array.from({ length: 5 }).map((_, index) => (
                    <div key={index} className="flex flex-col gap-2">
                        <div className="w-full aspect-[210/297] bg-gray-200 rounded-lg" />
                        <div className="h-5 w-3/4 bg-gray-200 rounded" />
                        <div className="h-4 w-16 bg-gray-200 rounded" />
                        <div className="flex gap-2">
                            <div className="h-8 w-16 bg-gray-200 rounded-lg" />
                            <div className="h-8 w-16 bg-gray-200 rounded-lg" />
                        </div>
                    </div>
                ))}
            </div>
        </main>
    )
}

export default function Projects() {
    return (
        <Suspense fallback={<ProjectsSkeleton />}>
            <ProjectsContent />
        </Suspense>
    )
}

async function ProjectsContent() {
    const session = await verifySession()

    if (!session?.userId) {
        return (
            <main className="flex-1 flex flex-col p-4 gap-4">
                <h1 className="text-8xlxl font-bold">Projects</h1>

                <div className="flex flex-col gap-1">
                    <p>You need to login to enter this page.</p>

                    <div className="flex gap-1">
                        <Link href="/login" className="hover:cursor-pointer text-green-600">
                            Login
                        </Link>
                        <span>or</span>
                        <Link href="/register" className="hover:cursor-pointer text-green-600">
                            Register
                        </Link>
                    </div>
                </div>
            </main>
        )
    }

    const projects = await prisma.project.findMany({
        where: { createdBy: session.userId },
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
        <main className="flex-1 flex flex-col items-center p-4 gap-1">
            <h1 className={`text-3xl ${specialElite.className}`}>My projects</h1>

            {projects.length === 0 ? (
                <div className="flex flex-col items-center text-center gap-4 py-12">
                    <p className="max-w-xl text-gray-600">
                        This is where you’ll find your translation projects.
                        Create a public project to get support from the community,
                        or a private one to translate on your own.
                    </p>

                    <div className="flex flex-col items-center gap-2">
                        <Link
                            href="/projects/createproject"
                            className="border-2 border-green-600 bg-green-600 text-white px-5 py-3 rounded-lg font-bold hover:bg-green-700 hover:border-green-700"
                        >
                            + Create first project
                        </Link>
                        <div className="pl-4 flex gap-3">
                            <span>or</span>

                            <Link
                                href="/projects/discover"
                                className="text-green-600 hover:underline font-medium"
                            >
                                Discover community projects
                            </Link>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6 w-full max-w-7xl mt-6">
                    {/* New project card in the same cover format */}
                    <div className="flex flex-col gap-2">
                        <div className="relative">
                            <Link
                                href="/projects/createproject"
                                className="group flex flex-col gap-2"
                                title="Create a new project"
                            >
                                <div className="relative w-full aspect-[210/297] border-2 border-dashed border-gray-400 hover:border-green-600 rounded-lg overflow-hidden bg-gray-50 hover:bg-green-50/50 flex flex-col items-center justify-center text-gray-500 hover:text-green-600 transition-colors group-hover:scale-105 transition-transform">
                                    <span className="font-bold text-5xl mb-1">+</span>
                                    <span className="font-semibold text-sm">New project</span>
                                </div>
                            </Link>
                        </div>

                        <Link href="/projects/createproject">
                            <h2 className="font-bold truncate hover:text-green-600">
                                New project
                            </h2>
                        </Link>

                        <span className="text-sm text-gray-400">
                            Create
                        </span>

                        <div className="flex items-center gap-2">
                            <Link
                                href="/projects/createproject"
                                className="border border-green-600 bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700 hover:border-green-700 text-sm font-medium"
                            >
                                + Create
                            </Link>
                        </div>
                    </div>

                    {projects.map((project) => {
                            const previewImage = project.coverImageUrl

                            return (
                                <div key={project.id} className="flex flex-col gap-2">
                                    <div className="relative">
                                        <Link
                                            href={`/projects/${project.number}`}
                                            className="group flex flex-col gap-2"
                                        >
                                            <div className="relative w-full aspect-[210/297] border-2 rounded-lg overflow-hidden bg-gray-100">
                                                {previewImage ? (
                                                    <ImageWithPlaceholder
                                                        src={`/api/page-image?pathname=${encodeURIComponent(previewImage)}`}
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
                                        </Link>

                                        <ProjectCardEditor
                                            projectId={project.id}
                                            projectName={project.projectName}
                                            visibility={project.visibility}
                                            originalLanguage={project.originalLanguage}
                                        />
                                    </div>

                                    <Link href={`/projects/${project.number}`}>
                                        <h2 className="font-bold truncate">
                                            {project.projectName}
                                        </h2>
                                    </Link>

                                    <span className="text-sm text-gray-500">
                                        {project.visibility === ProjectVisibility.PUBLIC
                                            ? "Public"
                                            : "Private"}
                                    </span>

                                    <LanguageBadges
                                projectNumber={project.number}
                                originalLanguage={project.originalLanguage}
                                languages={getProjectLanguages(project)}
                            />

                                    <div className="flex items-center gap-2">
                                        <Link
                                            href={`/projects/${project.number}`}
                                            className="border border-gray-300 text-gray-700 px-3 py-1 rounded-lg hover:bg-gray-100 text-sm cursor-pointer"
                                        >
                                            Read
                                        </Link>

                                        <Link
                                            href={`/projects/${project.number}/edit`}
                                            className="border border-gray-300 text-gray-700 px-3 py-1 rounded-lg hover:bg-gray-100 text-sm cursor-pointer"
                                        >
                                            Edit
                                        </Link>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
            )}
        </main>
    )
}
