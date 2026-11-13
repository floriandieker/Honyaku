
import { prisma } from '@/lib/prisma'
import { verifySession } from '@/lib/session'
import { ProjectVisibility } from '@/app/generated/prisma/client'
import { notFound, redirect } from 'next/navigation'
import ProjectComments from './ProjectComments'
import ProjectViewer from './ProjectViewer'
import { isProjectNumber, projectWhere } from '@/lib/projectSlug'

export const instant = false

type ProjectPageProps = {
    params: Promise<{
        slug: string
    }>
    searchParams: Promise<{
        lang?: string | string[]
    }>
}

export default async function ProjectPage({
    params,
    searchParams,
}: ProjectPageProps) {
    const { slug } = await params
    const { lang } = await searchParams
    const initialLanguage = typeof lang === 'string' ? lang : null

    const session = await verifySession()

    if (!session?.userId) {
        redirect('/login')
    }

    const project = await prisma.project.findUnique({
        where: projectWhere(slug),
        include: {
            user: {
                select: {
                    username: true,
                },
            },
            pages: {
                orderBy: {
                    pageNumber: 'asc',
                },
                include: {
                    translations: true,
                },
            },
            comments: {
                orderBy: {
                    createdAt: 'desc',
                },
                include: {
                    author: {
                        select: {
                            username: true,
                        },
                    },
                },
            },
        },
    })

    if (!project) {
        notFound()
    }

    const isOwner = project.createdBy === session.userId

    if (
        project.visibility !== ProjectVisibility.PUBLIC &&
        !isOwner
    ) {
        notFound()
    }

    // Old links with the long id -> short URL
    if (!isProjectNumber(slug)) {
        redirect(`/projects/${project.number}${initialLanguage ? `?lang=${encodeURIComponent(initialLanguage)}` : ''}`)
    }

    const bookmark = await prisma.pageBookmark.findUnique({
        where: {
            userId_projectId: {
                userId: session.userId,
                projectId: project.id,
            },
        },
        select: {
            pageId: true,
        },
    })

    const savedPages = project.pages.map((page) => ({
        id: page.id,
        pageNumber: page.pageNumber,
        imageUrl: `/api/page-image?pathname=${encodeURIComponent(page.imageUrl)}`,
        originalText: page.translations[0]?.originalText ?? '',
        translations: page.translations.map((translation) => ({
            language: translation.language,
            translatedText: translation.translatedText,
        })),
    }))

    return (
        <main className="max-w-6xl mx-auto p-6">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">
                    {project.projectName}
                </h1>

                <p className="text-gray-500 mt-2">
                    Created by {project.user.username}
                </p>
            </div>

            <ProjectViewer
                projectId={project.id}
                bookmarkedPageId={bookmark?.pageId ?? null}
                pages={savedPages}
                originalLanguage={project.originalLanguage}
                initialLanguage={initialLanguage}
                coverImageUrl={
                    project.coverImageUrl
                        ? `/api/page-image?pathname=${encodeURIComponent(project.coverImageUrl)}`
                        : null
                }
            />

            <ProjectComments
                projectId={project.id}
                initialComments={project.comments}
                isOwner={isOwner}
            />
        </main>
    )
}
