
import NavItems from "./NavItems"
import { logout } from "../actions/auth"
import { verifySession } from "@/lib/session"
import { prisma } from "@/lib/prisma"
import { CircleUser, MessageCircle } from "lucide-react"
import { connection } from "next/server"
import Link from "next/link"
import ImageWithPlaceholder from "./ImageWithPlaceholder"

export function HeaderSkeleton() {
    return (
        <header className="bg-white flex p-4 items-center justify-between border-2 sticky top-0 right-0 left-0 z-50 animate-pulse">
            <div className="flex gap-5 items-center">
                <div className="w-24 h-8 bg-gray-200 rounded" />

                <nav>
                    <ul className="flex gap-5">
                        <li className="w-12 h-5 bg-gray-200 rounded" />
                        <li className="w-20 h-5 bg-gray-200 rounded" />
                        <li className="w-32 h-5 bg-gray-200 rounded" />
                    </ul>
                </nav>
            </div>

            <div className="flex gap-4 pr-8 items-center">
                <div className="w-6 h-6 bg-gray-200 rounded-full" />
                <div className="w-8 h-8 bg-gray-200 rounded-full" />
                <div className="w-14 h-5 bg-gray-200 rounded" />
            </div>
        </header>
    )
}

export default function Header() {
    return <HeaderContent />
}

export async function HeaderContent() {
    await connection()
    const session = await verifySession()

    const unreadNotifications = session?.userId
        ? await prisma.projectCommentNotification.count({
            where: {
                recipientId: session.userId,
                isRead: false,
            },
        })
        : 0

    const user = session?.userId
        ? await prisma.user.findUnique({
            where: {
                id: session.userId,
            },
            select: {
                username: true,
                profileImageUrl: true,
            },
        })
        : null

    const profileImageUrl = user?.profileImageUrl
        ? `/api/page-image?pathname=${encodeURIComponent(user.profileImageUrl)}`
        : null

    return (
        <header className="bg-white flex p-4 items-center justify-between border-2 sticky top-0 right-0 left-0 z-50">
                <nav className="flex gap-5 items-center">
                    <div className="text-green-800 text-2xl">
                        <Link href="/">
                            <img src="/LogoTransparent.png" alt="" />
                        </Link>
                    </div>
                        <ul className="flex gap-5">
                            <li className={!session ? "hidden" : "block"}>
                                <NavItems href="/projects/my-projects">My Projects</NavItems>
                            </li>
                            <li className={!session ? "hidden" : "block"}>
                                <NavItems href="/projects/discover">Discover Projects</NavItems>
                            </li>
                        </ul>
                    </nav>

            <div className="flex gap-4 pr-8">
                {session ? (
                    <>
                        <Link
                            href="/notifications"
                            className="relative flex items-center hover:text-green-600"
                            title="Notifications"
                            aria-label={`Notifications${unreadNotifications > 0
                                ? `, ${unreadNotifications} unread`
                                : ""
                                }`}
                        >
                            <MessageCircle size={22} />

                            {unreadNotifications > 0 && (
                                <span className="absolute -top-1.5 -right-1.5 w-3 h-3 rounded-full bg-red-500 border-2 border-white" />
                            )}
                        </Link>

                        <Link
                            href="/profile"
                            className="flex items-center hover:text-green-600"
                            title="Profile"
                            aria-label="Profile"
                        >
                            {profileImageUrl ? (
                                <ImageWithPlaceholder
                                    src={profileImageUrl}
                                    wrapperClassName="w-8 h-8"
                                    className="w-8 h-8 rounded-full object-cover border border-gray-300"
                                    placeholder={<CircleUser size={22} />}
                                />
                            ) : (
                                <CircleUser size={22} />
                            )}
                        </Link>

                        <form action={logout}>
                            <button
                                type="submit"
                                className="hover:cursor-pointer hover:text-green-600"
                            >
                                Log out
                            </button>
                        </form>
                    </>
                ) : (
                    <>
                        <div className="hover:cursor-pointer">
                            <NavItems href="/login">Login</NavItems>
                        </div>
                        <div className="hover:cursor-pointer">
                            <NavItems href="/register">Sign up</NavItems>
                        </div>
                    </>
                )}
            </div>
        </header>
    )
}
