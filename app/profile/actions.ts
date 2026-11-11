
'use server'

import { put, del } from '@vercel/blob'
import { prisma } from '@/lib/prisma'
import { verifySession } from '@/lib/session'
import { revalidatePath } from 'next/cache'

export async function updateProfileField(
    field: 'username' | 'email',
    value: string
) {
    const session = await verifySession()

    if (!session?.userId) {
        return { error: 'You must be logged in.' }
    }

    const cleanedValue = value.trim()

    if (!cleanedValue) {
        return { error: `${field} is required.` }
    }

    if (field === 'username') {
        if (cleanedValue.length < 3 || cleanedValue.length > 30) {
            return { error: 'Username must be between 3 and 30 characters.' }
        }
    }

    if (field === 'email') {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedValue)) {
            return { error: 'Please enter a valid email address.' }
        }
    }

    const finalValue =
        field === 'email'
            ? cleanedValue.toLowerCase()
            : cleanedValue

    try {
        const existingUser = await prisma.user.findFirst({
            where: {
                [field]: finalValue,
                id: {
                    not: session.userId,
                },
            },
        })

        if (existingUser) {
            return {
                error: field === 'username'
                    ? 'This username is already taken.'
                    : 'This email address is already in use.',
            }
        }

        await prisma.user.update({
            where: {
                id: session.userId,
            },
            data: {
                [field]: finalValue,
            },
        })

        revalidatePath('/profile')

        return {
            success: true,
            value: finalValue,
        }

    } catch (error) {
        console.error('Error updating profile:', error)

        return { error: 'An error occurred while updating your profile.' }
    }
}


export async function updateProfileImage(file: File) {
    const session = await verifySession()

    if (!session?.userId) {
        return { error: 'You must be logged in.' }
    }

    const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/webp',
    ]

    const maxFileSize = 2 * 1024 * 1024

    if (!allowedTypes.includes(file.type)) {
        return { error: 'Invalid file type.' }
    }

    if (file.size > maxFileSize) {
        return { error: 'File size must not exceed 2 MB.' }
    }

    if (file.size === 0) {
        return { error: 'File is empty.' }
    }

    const user = await prisma.user.findUnique({
        where: {
            id: session.userId,
        },
        select: {
            profileImageUrl: true,
        },
    })

    if (!user) {
        return { error: 'User not found.' }
    }

    let uploadedImagePath: string | null = null

    try {
        const blob = await put(
            `users/${session.userId}/profile/${crypto.randomUUID()}`,
            file,
            {
                access: 'private',
                addRandomSuffix: true,
                contentType: file.type,
            }
        )

        uploadedImagePath = blob.pathname

        await prisma.user.update({
            where: {
                id: session.userId,
            },
            data: {
                profileImageUrl: blob.pathname,
            },
        })

        if (user.profileImageUrl) {
            await del(user.profileImageUrl).catch((error) => {
                console.error('Error deleting old profile image:', error)
            })
        }

        revalidatePath('/profile')

        return {
            success: true,
            imageUrl: `/api/page-image?pathname=${encodeURIComponent(blob.pathname)}`,
        }

    } catch (error) {
        if (uploadedImagePath) {
            await del(uploadedImagePath).catch((deleteError) => {
                console.error('Error cleaning up uploaded profile image:', deleteError)
            })
        }

        console.error('Error updating profile image:', error)

        return { error: 'An error occurred while updating the profile image.' }
    }
}
