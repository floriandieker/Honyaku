
import Link from "next/link"
import { Suspense } from "react"
import { verifySession } from "@/lib/session"
import { prisma } from "@/lib/prisma"
import { ProjectVisibility } from "@/app/generated/prisma/client"
import ProjectCardEditor from "./ProjectCardEditor"

type ProjectsProps = {
    searchParams: Promise<{
        filter?: string
    }>
}

function ProjectsSkeleton() {
    return (
        <main className="flex-1 flex flex-col p-4 gap-4 animate-pulse">
            {/* Title */}
            <div className="h-8 w-32 bg-gray-200 rounded" />

            {/* Filter buttons */}
            <div className="flex gap-2">
                <div className="h-10 w-28 bg-gray-200 rounded-lg" />
                <div className="h-10 w-36 bg-gray-200 rounded-lg" />
            </div>

            {/* New project button */}
            <div className="h-14 w-40 bg-gray-200 rounded-lg" />

            {/* Project cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {Array.from({ length: 3 }).map((_, index) => (
                    <div key={index} className="flex flex-col gap-2">
                        {/* Cover image */}
                        <div className="w-full aspect-[210/297] bg-gray-200 rounded-lg" />

                        {/* Project title */}
                        <div className="h-5 w-3/4 bg-gray-200 rounded" />

                        {/* Visibility */}
                        <div className="h-4 w-16 bg-gray-200 rounded" />

                        {/* Buttons */}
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

export default function Projects({ searchParams }: ProjectsProps) {
    return (
        <Suspense fallback={<ProjectsSkeleton />}>
            <ProjectsContent searchParams={searchParams} />
        </Suspense>
    )
}

async function ProjectsContent({ searchParams }: ProjectsProps) {
    const session = await verifySession()

    if (!session?.userId) {
        return (
            <main className="flex-1 flex flex-col p-4 gap-4">
                <h1 className="text-2xl font-bold">Projects</h1>

                <div className="flex flex-col gap-1">
                    <p>You need to login to enter this page.</p>

                    <div className="flex gap-1">
                        <Link href="/login" className="hover:cursor-pointer text-green-600">Login</Link>
                        <span>or</span>
                        <Link href="/register" className="hover:cursor-pointer text-green-600">Register</Link>
                    </div>
                </div>
            </main>
        )
    }

    const { filter } = await searchParams
    const activeFilter = filter === "public" ? "public" : "my"

    const projects = await prisma.project.findMany({
        where: activeFilter === "my"
            ? { createdBy: session.userId }
            : {
                visibility: ProjectVisibility.PUBLIC,
                createdBy: { not: session.userId },
            },
        orderBy: { createdAt: "desc" },
    })

    return (
        <main className="flex-1 flex flex-col p-4 gap-4">
            <h1 className="text-2xl font-bold">Projects</h1>

            <div className="flex gap-2">
                <Link
                    href="/projects?filter=my"
                    className={`px-4 py-2 border rounded-lg ${
                        activeFilter === "my"
                            ? "bg-green-600 text-white border-green-600"
                            : "hover:bg-gray-100"
                    }`}
                >
                    My projects
                </Link>

                <Link
                    href="/projects?filter=public"
                    className={`px-4 py-2 border rounded-lg ${
                        activeFilter === "public"
                            ? "bg-green-600 text-white border-green-600"
                            : "hover:bg-gray-100"
                    }`}
                >
                    Public projects
                </Link>
            </div>

            {activeFilter === "my" && (
                <Link
                    href="/projects/createproject"
                    className="p-4 border-2 hover:bg-green-600 w-fit"
                    title="Create a new project"
                >
                    <div className="flex gap-2">
                        <span className="font-extrabold">+</span>
                        <span>New project</span>
                    </div>
                </Link>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
                {projects.map((project) => {
                    const isOwner = project.createdBy === session.userId
                    const previewImage = project.coverImageUrl

                    return (
                        <div key={project.id} className="flex flex-col gap-2">
                            <div className="relative">
                                <Link
                                    href={`/projects/${project.id}`}
                                    className="group flex flex-col gap-2"
                                >
                                    <div className="relative w-full aspect-[210/297] border-2 rounded-lg overflow-hidden bg-gray-100">
                                        {previewImage ? (
                                            <img
                                                src={`/api/page-image?pathname=${encodeURIComponent(previewImage)}`}
                                                alt={`${project.projectName} preview`}
                                                className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-gray-500">
                                                No preview available
                                            </div>
                                        )}
                                    </div>
                                </Link>

                                {isOwner && (
                                    <ProjectCardEditor
                                        projectId={project.id}
                                        projectName={project.projectName}
                                        visibility={project.visibility}
                                    />
                                )}
                            </div>

                            <Link href={`/projects/${project.id}`}>
                                <h2 className="font-bold truncate">
                                    {project.projectName}
                                </h2>
                            </Link>

                            <span className="text-sm text-gray-500">
                                {project.visibility === ProjectVisibility.PUBLIC
                                    ? "Public"
                                    : "Private"}
                            </span>

                            <div className="flex items-center gap-2">
                                <Link
                                    href={`/projects/${project.id}`}
                                    className="border border-gray-300 text-gray-700 px-3 py-1 rounded-lg hover:bg-gray-100 text-sm"
                                >
                                    Read
                                </Link>

                                {isOwner && (
                                    <Link
                                        href={`/projects/${project.id}/edit`}
                                        className="border border-gray-300 text-gray-700 px-3 py-1 rounded-lg hover:bg-gray-100 text-sm"
                                    >
                                        Edit
                                    </Link>
                                )}
                            </div>
                        </div>
                    )
                })}
            </div>

            {projects.length === 0 && (
                <p className="text-gray-500">
                    {activeFilter === "my"
                        ? "You haven't created any projects yet."
                        : "No public projects available yet."}
                </p>
            )}
        </main>
    )
}
