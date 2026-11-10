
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
