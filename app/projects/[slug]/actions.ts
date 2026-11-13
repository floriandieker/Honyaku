
'use server'

import { prisma } from '@/lib/prisma'
import { verifySession } from '@/lib/session'
import { ProjectVisibility } from '@/app/generated/prisma/client'
import { revalidatePath } from 'next/cache'

export async function createProjectComment(
    projectId: string,
    content: string
) {
    const session = await verifySession()
    const userId = session?.userId

    if (!userId) {
        return { error: 'You must be logged in.' }
    }

    const commentContent = content.trim()

    if (!commentContent) {
        return { error: 'Comment cannot be empty.' }
    }

    if (commentContent.length > 2000) {
        return { error: 'Comment must not exceed 2000 characters.' }
    }

    const project = await prisma.project.findUnique({
        where: {
            id: projectId,
        },
        select: {
            id: true,
            createdBy: true,
            visibility: true,
        },
    })

    if (!project || project.visibility !== ProjectVisibility.PUBLIC) {
        return { error: 'Project not found or not publicly available.' }
    }

    try {
        await prisma.$transaction(async (tx) => {
            const comment = await tx.projectComment.create({
                data: {
                    content: commentContent,
                    projectId: project.id,
                    authorId: userId,
                },
            })

            // Only notify the project owner when another user comments.
            if (project.createdBy !== userId) {
                await tx.projectCommentNotification.create({
                    data: {
                        recipientId: project.createdBy,
                        commentId: comment.id,
                    },
                })
            }
        })

        revalidatePath(`/projects/${projectId}`)

        return { success: true }
    } catch (error) {
        console.error('Error creating project comment:', error)

        return {
            error: 'An error occurred while creating the comment.',
        }
    }
}

// Sets (or moves) the current user's bookmark in a project to the given page
export async function setPageBookmark(projectId: string, pageId: string) {
    const session = await verifySession()
    const userId = session?.userId

    if (!userId) {
        return { error: 'You must be logged in.' }
    }

    const page = await prisma.page.findFirst({
        where: {
            id: pageId,
            projectId,
        },
        select: {
            project: {
                select: {
                    createdBy: true,
                    visibility: true,
                },
            },
        },
    })

    // Only pages of projects the user is allowed to view can be bookmarked
    if (
        !page ||
        (page.project.visibility !== ProjectVisibility.PUBLIC &&
            page.project.createdBy !== userId)
    ) {
        return { error: 'Page not found or access denied.' }
    }

    try {
        await prisma.pageBookmark.upsert({
            where: {
                userId_projectId: {
                    userId,
                    projectId,
                },
            },
            create: {
                userId,
                projectId,
                pageId,
            },
            update: {
                pageId,
            },
        })

        return { success: true }
    } catch (error) {
        console.error('Error saving bookmark:', error)

        return { error: 'An error occurred while saving the bookmark.' }
    }
}

export async function removePageBookmark(projectId: string) {
    const session = await verifySession()
    const userId = session?.userId

    if (!userId) {
        return { error: 'You must be logged in.' }
    }

    try {
        await prisma.pageBookmark.deleteMany({
            where: {
                userId,
                projectId,
            },
        })

        return { success: true }
    } catch (error) {
        console.error('Error removing bookmark:', error)

        return { error: 'An error occurred while removing the bookmark.' }
    }
}
