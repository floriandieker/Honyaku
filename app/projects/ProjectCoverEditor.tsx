
'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil } from 'lucide-react'
import { updateProjectCover } from './actions'

type ProjectCoverEditorProps = {
    projectId: string
}

export default function ProjectCoverEditor({
    projectId
}: ProjectCoverEditorProps) {
    const router = useRouter()
    const fileInputRef = useRef<HTMLInputElement>(null)

    const [isUploading, setIsUploading] = useState(false)

    async function handleFileChange(
        event: React.ChangeEvent<HTMLInputElement>
    ) {
        const file = event.target.files?.[0]

        if (!file) return

        setIsUploading(true)

        try {
            const result = await updateProjectCover(projectId, file)

            if ('error' in result) {
                alert(result.error)
                return
            }

            router.refresh()

        } catch (error) {
            console.error('Error updating cover:', error)
            alert('An error occurred while updating the cover.')
        } finally {
            setIsUploading(false)

            if (fileInputRef.current) {
                fileInputRef.current.value = ''
            }
        }
    }

    return (
        <>
            <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                onClick={(event) => event.stopPropagation()}
                className="hidden"
            />

            <button
                type="button"
                onClick={(event) => {
                    event.preventDefault()
                    event.stopPropagation()
                    fileInputRef.current?.click()
                }}
                disabled={isUploading}
                title="Edit cover"
                aria-label="Edit cover"
                className="absolute top-2 right-2 z-10 p-2 rounded-full bg-white text-gray-800 shadow-md hover:bg-gray-200 disabled:opacity-50"
            >
                {isUploading ? (
                    <span className="text-xs">...</span>
                ) : (
                    <Pencil size={18} />
                )}
            </button>
        </>
    )
}
