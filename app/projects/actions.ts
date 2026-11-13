
'use server'

import { put, del } from '@vercel/blob'
import { prisma } from '@/lib/prisma'
import { verifySession } from '@/lib/session'
import { revalidatePath } from 'next/cache'
import { ProjectVisibility } from '@/app/generated/prisma/client'

export async function updateProjectCover(
    projectId: string,
    coverImage: File
) {
    const session = await verifySession()

    if (!session?.userId) {
        return { error: 'You must be logged in.' }
    }

    if (!coverImage || coverImage.size === 0) {
        return { error: 'Please select an image.' }
    }

    const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp'
    ]

    if (!allowedTypes.includes(coverImage.type)) {
        return { error: 'Only JPG, PNG and WebP images are allowed.' }
    }

    if (coverImage.size > 6 * 1024 * 1024) {
        return { error: 'Cover image must not exceed 6 MB.' }
    }

    const project = await prisma.project.findFirst({
        where: {
            id: projectId,
            createdBy: session.userId
        },
        select: {
            coverImageUrl: true
        }
    })

    if (!project) {
        return { error: 'Project not found or access denied.' }
    }

    let newCoverImageUrl: string | null = null

    try {
        const blob = await put(
            `project-covers/${session.userId}/${crypto.randomUUID()}`,
            coverImage,
            {
                access: 'private',
                addRandomSuffix: false
            }
        )

        newCoverImageUrl = blob.pathname

        await prisma.project.update({
            where: {
                id: projectId
            },
            data: {
                coverImageUrl: newCoverImageUrl
            }
        })

        if (project.coverImageUrl) {
            try {
                await del(project.coverImageUrl)
            } catch (deleteError) {
                console.error('Error deleting old cover:', deleteError)
            }
        }

        revalidatePath('/projects/my-projects')

        return { success: true }

    } catch (error) {
        console.error('Error updating project cover:', error)

        if (newCoverImageUrl) {
            try {
                await del(newCoverImageUrl)
            } catch (deleteError) {
                console.error('Error deleting unused cover:', deleteError)
            }
        }

        return { error: 'An error occurred while updating the cover.' }
    }
}

export async function renameProject(
    projectId: string,
    projectName: string
) {
    const session = await verifySession()

    if (!session?.userId) {
        return { error: 'You must be logged in.' }
    }

    const name = projectName.trim()

    if (!name) {
        return { error: 'Project name is required.' }
    }

    const project = await prisma.project.findFirst({
        where: {
            id: projectId,
            createdBy: session.userId
        },
        select: {
            id: true
        }
    })

    if (!project) {
        return { error: 'Project not found or access denied.' }
    }

    try {
        await prisma.project.update({
            where: {
                id: projectId
            },
            data: {
                projectName: name
            }
        })

        revalidatePath('/projects/my-projects')

        return { success: true }

    } catch (error) {
        console.error('Error renaming project:', error)
        return { error: 'An error occurred while renaming the project.' }
    }
}

export async function updateProjectVisibility(
    projectId: string,
    visibility: ProjectVisibility
) {
    const session = await verifySession()

    if (!session?.userId) {
        return { error: 'You must be logged in.' }
    }

    if (
        visibility !== ProjectVisibility.PUBLIC &&
        visibility !== ProjectVisibility.PRIVATE
    ) {
        return { error: 'Invalid project visibility.' }
    }

    const project = await prisma.project.findFirst({
        where: {
            id: projectId,
            createdBy: session.userId
        },
        select: {
            id: true
        }
    })

    if (!project) {
        return { error: 'Project not found or access denied.' }
    }

    try {
        await prisma.project.update({
            where: {
                id: projectId
            },
            data: {
                visibility
            }
        })

        revalidatePath('/projects/my-projects')

        return { success: true }

    } catch (error) {
        console.error('Error updating project visibility:', error)
        return { error: 'An error occurred while updating visibility.' }
    }
}

export async function deleteProject(projectId: string) {
    const session = await verifySession()

    if (!session?.userId) {
        return { error: 'You must be logged in.' }
    }

    if (!projectId) {
        return { error: 'Invalid project ID.' }
    }

    try {
        // Find the project and verify ownership.
        const project = await prisma.project.findFirst({
            where: {
                id: projectId,
                createdBy: session.userId
            },
            select: {
                coverImageUrl: true,
                pages: {
                    select: {
                        imageUrl: true
                    }
                }
            }
        })

        if (!project) {
            return { error: 'Project not found or access denied.' }
        }

        // Collect all stored image paths.
        const blobPaths = [
            project.coverImageUrl,
            ...project.pages.map((page) => page.imageUrl)
        ].filter((path): path is string => Boolean(path))

        // Delete the project and its related database records.
        await prisma.project.delete({
            where: {
                id: projectId
            }
        })

        // Delete the associated images from Vercel Blob.
        for (const path of new Set(blobPaths)) {
            try {
                await del(path)
            } catch (deleteError) {
                console.error(
                    `Error deleting project image ${path}:`,
                    deleteError
                )
            }
        }

        revalidatePath('/projects/my-projects')
        revalidatePath('/projects/discover')
        revalidatePath(`/projects/${projectId}`)

        return { success: true }

    } catch (error) {
        console.error('Error deleting project:', error)
        return { error: 'An error occurred while deleting the project.' }
    }
}
