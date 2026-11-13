
'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createProjectComment } from './actions'
import { formatDateTime } from "@/lib/formatDate"

type Comment = {
    id: string
    content: string
    createdAt: Date
    author: {
        username: string
    }
}

type ProjectCommentsProps = {
    projectId: string
    initialComments: Comment[]
    isOwner: boolean
}

export default function ProjectComments({
    projectId,
    initialComments,
}: ProjectCommentsProps) {
    const router = useRouter()

    const [content, setContent] = useState('')
    const [error, setError] = useState('')
    const [isPending, startTransition] = useTransition()

    function handleSubmit() {
        setError('')

        startTransition(async () => {
            const result = await createProjectComment(projectId, content)

            if ('error' in result && typeof result.error === 'string') {
                setError(result.error)
                return
            }

            setContent('')
            router.refresh()
        })
    }

    return (
        <section className="flex flex-col gap-4 mt-8">
            <h2 className="text-xl font-bold">
                Comments ({initialComments.length})
            </h2>

            <div className="flex flex-col gap-2">
                <textarea
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                    placeholder="Write a comment..."
                    maxLength={2000}
                    rows={4}
                    className="border rounded-lg p-3 resize-y"
                />

                <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">
                        {content.length}/2000
                    </span>

                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isPending || !content.trim()}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
                    >
                        {isPending ? 'Sending...' : 'Send comment'}
                    </button>
                </div>

                {error && (
                    <p className="text-red-600 text-sm">
                        {error}
                    </p>
                )}
            </div>

            <div className="flex flex-col gap-4">
                {initialComments.map((comment) => (
                    <article
                        key={comment.id}
                        className="border rounded-lg p-4 flex flex-col gap-2"
                    >
                        <div className="flex justify-between items-center gap-2">
                            <span className="font-bold">
                                {comment.author.username}
                            </span>

                            <time className="text-sm text-gray-500">
                                {formatDateTime(comment.createdAt)}
                            </time>
                        </div>

                        <p className="whitespace-pre-wrap break-words">
                            {comment.content}
                        </p>
                    </article>
                ))}

                {initialComments.length === 0 && (
                    <p className="text-gray-500">
                        No comments yet.
                    </p>
                )}
            </div>
        </section>
    )
}
