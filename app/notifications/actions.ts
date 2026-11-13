
'use server'

import { prisma } from '@/lib/prisma'
import { verifySession } from '@/lib/session'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function markNotificationAsRead(formData: FormData) {
    const session = await verifySession()
    const userId = session?.userId

    if (!userId) {
        redirect('/login')
    }

    const notificationId = formData.get('notificationId')

    if (
        typeof notificationId !== 'string' ||
        !notificationId
    ) {
        redirect('/notifications')
    }

    const notification = await prisma.projectCommentNotification.findFirst({
        where: {
            id: notificationId,
            recipientId: userId,
        },
        select: {
            comment: {
                select: {
                    project: {
                        select: {
                            number: true,
                        },
                    },
                },
            },
        },
    })

    if (!notification) {
        redirect('/notifications')
    }

    await prisma.projectCommentNotification.updateMany({
        where: {
            id: notificationId,
            recipientId: userId,
        },
        data: {
            isRead: true,
        },
    })

    revalidatePath('/')
    revalidatePath('/notifications')

    redirect(`/projects/${notification.comment.project.number}`)
}
