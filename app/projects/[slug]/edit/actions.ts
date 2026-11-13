'use server'

import { put, del } from '@vercel/blob'
import { verifySession } from '@/lib/session'
import { prisma } from '@/lib/prisma'
import { ProjectVisibility } from '@/app/generated/prisma/client'
import { isLanguageCode } from '@/lib/languages'
import { revalidatePath } from 'next/cache'


export async function uploadPageImage(
    projectId: string,
    file: File,
    originalText: string,
    translatedText: string,
    language: string
) {
    const session = await verifySession()

    if (!session?.userId) {
        return { error: 'You must be logged in.' }
    }

    const project = await prisma.project.findFirst({
        where: {
            id: projectId,
            createdBy: session.userId,
        },
    })

    if (!project) {
        return { error: 'Project not found or access denied.' }
    }

    const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp',
    ]

    const allowedLanguages = ['EN', 'JA', 'DE']

    const maxFileSize = 6 * 1024 * 1024

    if (!allowedTypes.includes(file.type)) {
        return { error: 'Invalid file type.' }
    }

    if (file.size > maxFileSize) {
        return { error: 'File size must not exceed 6 MB.' }
    }

    if (file.size === 0) {
        return { error: 'File is empty.' }
    }

    if (!allowedLanguages.includes(language)) {
        return { error: 'Invalid translation language.' }
    }

    const highestPage = await prisma.page.aggregate({
        where: {
            projectId: projectId,
        },
        _max: {
            pageNumber: true,
        },
    })

    const nextPageNumber = (highestPage._max.pageNumber ?? 0) + 1

    const blob = await put(
        `projects/${projectId}/${crypto.randomUUID()}`,
        file,
        {
            access: 'private',
            addRandomSuffix: true,
            contentType: file.type,
        }
    )

    const page = await prisma.page.create({
        data: {
            pageNumber: nextPageNumber,
            imageUrl: blob.pathname,
            projectId: projectId,
            translations: {
                create: {
                    originalText: originalText,
                    translatedText: translatedText,
                    language: language,
                },
            },
        },
    })


    return {
        success: true,
        page: {
            id: page.id,
            pageNumber: page.pageNumber,
            imageUrl: `/api/page-image?pathname=${encodeURIComponent(blob.pathname)}`,
            originalText: originalText,
            translatedText: translatedText,
            translationLanguage: language,
        },
    }
}




export async function updatePage(
    projectId: string,
    pageId: string,
    file: File | null,
    originalText: string,
    translatedText: string,
    language: string
) {
    const session = await verifySession()

    if (!session?.userId) {
        return { error: 'You must be logged in.' }
    }

    const project = await prisma.project.findFirst({
        where: {
            id: projectId,
            createdBy: session.userId,
        },
    })

    if (!project) {
        return { error: 'Project not found or access denied.' }
    }

    const page = await prisma.page.findFirst({
        where: {
            id: pageId,
            projectId: projectId,
        },
        include: {
            translations: true,
        },
    })

    if (!page) {
        return { error: 'Page not found.' }
    }

    const allowedLanguages = ['EN', 'JA', 'DE']

    if (!allowedLanguages.includes(language)) {
        return { error: 'Invalid translation language.' }
    }

    let newImagePath = page.imageUrl
    let uploadedImagePath: string | null = null

    if (file) {
        const allowedTypes = [
            'image/jpeg',
            'image/png',
            'image/webp',
        ]

        const maxFileSize = 6 * 1024 * 1024

        if (!allowedTypes.includes(file.type)) {
            return { error: 'Invalid file type.' }
        }

        if (file.size > maxFileSize) {
            return { error: 'File size must not exceed 6 MB.' }
        }

        if (file.size === 0) {
            return { error: 'File is empty.' }
        }

        const blob = await put(
            `projects/${projectId}/${crypto.randomUUID()}`,
            file,
            {
                access: 'private',
                addRandomSuffix: true,
                contentType: file.type,
            }
        )

        newImagePath = blob.pathname
        uploadedImagePath = blob.pathname
    }

    try {
        const updatedTranslation = await prisma.$transaction(async (tx) => {

            await tx.page.update({
                where: {
                    id: pageId,
                },
                data: {
                    imageUrl: newImagePath,
                },
            })

            const existingTranslation = page.translations[0]

            if (existingTranslation) {
                return await tx.translation.update({
                    where: {
                        id: existingTranslation.id,
                    },
                    data: {
                        originalText,
                        translatedText,
                        language,
                    },
                })
            }

            return await tx.translation.create({
                data: {
                    pageId,
                    originalText,
                    translatedText,
                    language,
                },
            })
        })

        if (uploadedImagePath) {
            await del(page.imageUrl).catch((error) => {
                console.error('Error deleting old image:', error)
            })
        }

        return {
            success: true,
            page: {
                id: page.id,
                pageNumber: page.pageNumber,
                imageUrl: `/api/page-image?pathname=${encodeURIComponent(newImagePath)}`,
                originalText: updatedTranslation.originalText,
                translatedText: updatedTranslation.translatedText,
                translationLanguage: updatedTranslation.language,
            },
        }

    } catch (error) {
        if (uploadedImagePath) {
            await del(uploadedImagePath).catch((deleteError) => {
                console.error('Error cleaning up uploaded image:', deleteError)
            })
        }

        console.error('Error updating page:', error)

        return { error: 'An error occurred while updating the page.' }
    }
}


export async function deletePageFromDatabase(
    projectId: string,
    pageId: string
) {
    const session = await verifySession()

    if (!session?.userId) {
        return { error: 'You must be logged in.' }
    }

    const project = await prisma.project.findFirst({
        where: {
            id: projectId,
            createdBy: session.userId,
        },
    })

    if (!project) {
        return { error: 'Project not found or access denied.' }
    }

    const page = await prisma.page.findFirst({
        where: {
            id: pageId,
            projectId: projectId,
        },
    })

    if (!page) {
        return { error: 'Page not found.' }
    }

    await prisma.page.delete({
        where: {
            id: pageId,
        },
    })

    try {
        await del(page.imageUrl)
    } catch (error) {
        console.error('Error deleting image from Blob:', error)
    }

    return { success: true }
}


export async function updatePageNumber(
    projectId: string,
    pageId: string,
    pageNumber: number
) {
    const session = await verifySession()

    if (!session?.userId) {
        return { error: 'You must be logged in.' }
    }

    if (!Number.isInteger(pageNumber) || pageNumber < 1) {
        return { error: 'Please enter a valid page number.' }
    }

    const project = await prisma.project.findFirst({
        where: {
            id: projectId,
            createdBy: session.userId,
        },
    })

    if (!project) {
        return { error: 'Project not found or access denied.' }
    }

    const page = await prisma.page.findFirst({
        where: {
            id: pageId,
            projectId: projectId,
        },
    })

    if (!page) {
        return { error: 'Page not found.' }
    }

    const existingPage = await prisma.page.findFirst({
        where: {
            projectId: projectId,
            pageNumber: pageNumber,
            id: {
                not: pageId,
            },
        },
    })

    if (existingPage) {
        return { error: 'This page number is already in use.' }
    }

    try {
        await prisma.page.update({
            where: {
                id: pageId,
            },
            data: {
                pageNumber: pageNumber,
            },
        })

        return { success: true, pageNumber }

    } catch (error) {
        console.error('Error updating page number:', error)
        return { error: 'An error occurred while updating the page number.' }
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
            createdBy: session.userId,
        },
    })

    if (!project) {
        return { error: 'Project not found or access denied.' }
    }

    await prisma.project.update({
        where: {
            id: projectId,
        },
        data: {
            projectName: name,
        },
    })

    return { success: true }
}

export async function updateProjectVisibility(
    projectId: string,
    visibility: ProjectVisibility
) {
    const session = await verifySession()

    if (!session?.userId) {
        return { error: 'You must be logged in.' }
    }

    if (visibility !== 'PRIVATE' && visibility !== 'PUBLIC') {
        return { error: 'Invalid project visibility.' }
    }

    const project = await prisma.project.findFirst({
        where: {
            id: projectId,
            createdBy: session.userId,
        },
    })

    if (!project) {
        return { error: 'Project not found or access denied.' }
    }

    await prisma.project.update({
        where: {
            id: projectId,
        },
        data: {
            visibility,
        },
    })

    return { success: true }
}
export async function updateProjectOriginalLanguage(
    projectId: string,
    originalLanguage: string | null
) {
    const session = await verifySession()

    if (!session?.userId) {
        return { error: 'You must be logged in.' }
    }

    if (originalLanguage && !isLanguageCode(originalLanguage)) {
        return { error: 'Invalid original language.' }
    }

    const result = await prisma.project.updateMany({
        where: {
            id: projectId,
            createdBy: session.userId,
        },
        data: {
            originalLanguage: originalLanguage || null,
        },
    })

    if (result.count === 0) {
        return { error: 'Project not found or access denied.' }
    }

    revalidatePath('/projects/my-projects')
    revalidatePath(`/projects/${projectId}`)

    return { success: true }
}
