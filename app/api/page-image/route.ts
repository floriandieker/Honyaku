
import { NextRequest, NextResponse } from "next/server"
import { get } from "@vercel/blob"
import { verifySession } from "@/lib/session"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
    const session = await verifySession()

    const pathname = request.nextUrl.searchParams.get("pathname")

    if (!pathname) {
        return NextResponse.json(
            { error: "Missing image pathname." },
            { status: 400 }
        )
    }

    // Check if the image belongs to a page
    const page = await prisma.page.findFirst({
        where: {
            imageUrl: pathname,
        },
        include: {
            project: true,
        },
    })

    // Check if the image belongs to a project cover
    let project = page?.project

    if (!project) {
        project = await prisma.project.findFirst({
            where: {
                coverImageUrl: pathname,
            },
        }) ?? undefined
    }

    // Check if the image belongs to a user profile
    if (!page && !project) {
        const user = await prisma.user.findFirst({
            where: {
                profileImageUrl: pathname,
            },
            select: {
                id: true,
            },
        })

        if (!user || user.id !== session?.userId) {
            return new NextResponse("Access denied.", { status: 403 })
        }
    } else {
        // Check project access permissions
        const isOwner = session?.userId === project?.createdBy
        const isPublic = project?.visibility === "PUBLIC"

        if (!isOwner && !isPublic) {
            return new NextResponse("Access denied.", { status: 403 })
        }
    }

    // Retrieve private Blob image
    const blob = await get(pathname, {
        access: "private",
    })

    if (!blob || blob.statusCode !== 200) {
        return new NextResponse("Image not found.", { status: 404 })
    }

    return new NextResponse(blob.stream, {
        headers: {
            "Content-Type": blob.blob.contentType,
            "X-Content-Type-Options": "nosniff",
            "Cache-Control": "private, no-cache",
        },
    })
}
