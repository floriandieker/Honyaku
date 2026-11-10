
'use server'

import { put, del } from '@vercel/blob'
import { prisma } from '@/lib/prisma'
import { verifySession } from '@/lib/session'
import { ProjectVisibility } from '@/app/generated/prisma/client'
import { revalidatePath } from 'next/cache'

export async function createProject(
    projectName: string,
    visibility: ProjectVisibility,
    coverImage: File | null
) {
    const session = await verifySession()

    if (!session?.userId) {
        return { error: 'You must be logged in.' }
    }

    const name = projectName.trim()

    if (!name) {
        return { error: 'Project name is required.' }
    }

    let coverImageUrl: string | null = null
    let projectCreated = false

    try {
        // Upload cover image
        if (coverImage && coverImage.size > 0) {
            const allowedTypes = [
                'image/jpeg',
                'image/png',
                'image/webp'
            ]

            if (!allowedTypes.includes(coverImage.type)) {
                return { error: 'Only JPG, PNG and WebP images are allowed.' }
            }

            if (coverImage.size > 2 * 1024 * 1024) {
                return { error: 'Cover image must not exceed 2 MB.' }
            }

            const blob = await put(
                `project-covers/${session.userId}/${crypto.randomUUID()}`,
                coverImage,
                {
                    access: 'private',
                    addRandomSuffix: false
                }
            )

            coverImageUrl = blob.pathname
        }

        // Create project in database
        const project = await prisma.project.create({
            data: {
                projectName: name,
                visibility,
                coverImageUrl,
                createdBy: session.userId,
            },
        })

        projectCreated = true

        revalidatePath('/projects')

        return {
            success: true,
            projectId: project.id
        }

    } catch (error) {
        console.error('Create project error:', error)

        // Delete uploaded image if project creation failed
        if (coverImageUrl && !projectCreated) {
            try {
                await del(coverImageUrl)
            } catch (deleteError) {
                console.error('Error deleting unused cover image:', deleteError)
            }
        }

        return {
            error: process.env.NODE_ENV === 'development'
                ? `Create project failed: ${error instanceof Error ? error.message : String(error)}`
                : 'An error occurred while creating the project.'
        }
    }
}
