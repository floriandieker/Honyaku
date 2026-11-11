
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { verifySession } from '@/lib/session'
import ProfileEditor from './ProfileEditor'

export const instant = false

export default async function ProfilePage() {
    const session = await verifySession()

    if (!session?.userId) {
        redirect('/login')
    }

    const user = await prisma.user.findUnique({
        where: {
            id: session.userId,
        },
        select: {
            username: true,
            email: true,
            profileImageUrl: true,
        },
    })

    if (!user) {
        redirect('/login')
    }

    const profileImageUrl = user.profileImageUrl
        ? `/api/page-image?pathname=${encodeURIComponent(user.profileImageUrl)}`
        : null

    return (
        <ProfileEditor
            username={user.username}
            email={user.email}
            profileImageUrl={profileImageUrl}
        />
    )
}
