
import { prisma } from "@/lib/prisma"
import { verifySession } from "@/lib/session"
import ProjectEditor from "./ProjectEditor"
import { redirect } from "next/navigation"
import { isProjectNumber, projectWhere } from "@/lib/projectSlug"

export const instant = false

export default async function Page({
    params,
}: {
    params: Promise<{ slug: string }>
}) {
    const { slug } = await params
    const session = await verifySession()
    

    if (!session?.userId) {
        return (
            <main>
                <h1>You must be logged in.</h1>
            </main>
        )
    }

    const project = await prisma.project.findFirst({
        where: {
            ...projectWhere(slug),
            createdBy: session.userId,
        },
        include: {
            pages: {
                orderBy: {
                    pageNumber: "asc",
                },
                include: {
                    translations: true,
                },
            },
        },
    })

    if (!project) {
        return (
            <main>
                <h1>Project not found</h1>
            </main>
        )
    }

    // Old links with the long id -> short URL
    if (!isProjectNumber(slug)) {
        redirect(`/projects/${project.number}/edit`)
    }

    const savedPages = project.pages.map((page) => ({
        id: page.id,
        pageNumber: page.pageNumber,
        imageUrl: `/api/page-image?pathname=${encodeURIComponent(page.imageUrl)}`,
        originalText: page.translations[0]?.originalText ?? "",
        translatedText: page.translations[0]?.translatedText ?? "",
        translationLanguage: page.translations[0]?.language ?? "EN",
    }))

    const coverImageUrl = project.coverImageUrl
        ? `/api/page-image?pathname=${encodeURIComponent(project.coverImageUrl)}`
        : null

    return (
        <ProjectEditor
            projectId={project.id}
            projectName={project.projectName}
            visibility={project.visibility}
            originalLanguage={project.originalLanguage}
            initialPages={savedPages}
            coverImageUrl={coverImageUrl}
        />
    )
}
