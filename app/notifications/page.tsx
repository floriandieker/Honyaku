
import { prisma } from '@/lib/prisma'
import { verifySession } from '@/lib/session'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { markNotificationAsRead } from './actions'
import { formatDateTime } from "@/lib/formatDate"

export const instant = false

export default async function NotificationsPage() {
    await connection()

    const session = await verifySession()

    if (!session?.userId) {
        redirect('/login')
    }

    const notifications = await prisma.projectCommentNotification.findMany({
        where: {
            recipientId: session.userId,
        },
        orderBy: {
            createdAt: 'desc',
        },
        include: {
            comment: {
                include: {
                    author: {
                        select: {
                            username: true,
                        },
                    },
                    project: {
                        select: {
                            id: true,
                            projectName: true,
                        },
                    },
                },
            },
        },
    })

    return (
        <main className="flex-1 max-w-4xl mx-auto p-6">
            <h1 className="text-3xl font-bold mb-6">
                Notifications
            </h1>

            <div className="flex flex-col gap-4">
                {notifications.map((notification) => (
                    <article
                        key={notification.id}
                        className={`border rounded-lg p-4 flex flex-col gap-3 ${
                            notification.isRead
                                ? 'bg-white'
                                : 'bg-blue-50 border-blue-200'
                        }`}
                    >
                        <div className="flex justify-between items-center gap-2">
                            <p className="font-semibold">
                                {notification.comment.author.username}
                                {' commented on your project '}
                                {notification.comment.project.projectName}
                            </p>

                            {!notification.isRead && (
                                <span className="text-sm text-blue-600 font-semibold">
                                    New
                                </span>
                            )}
                        </div>

                        <p className="text-gray-700 whitespace-pre-wrap break-words">
                            {notification.comment.content}
                        </p>

                        <div className="flex justify-between items-center gap-4">
                            <time className="text-sm text-gray-500">
                                {formatDateTime(notification.createdAt)}
                            </time>

                            <form action={markNotificationAsRead}>
                                <input
                                    type="hidden"
                                    name="notificationId"
                                    value={notification.id}
                                />

                                <button
                                    type="submit"
                                    className="text-blue-600 hover:text-blue-800 font-medium"
                                >
                                    {notification.isRead
                                        ? 'View project'
                                        : 'Read notification'}
                                </button>
                            </form>
                        </div>
                    </article>
                ))}

                {notifications.length === 0 && (
                    <p className="text-gray-500">
                        You have no notifications yet.
                    </p>
                )}
            </div>
        </main>
    )
}
