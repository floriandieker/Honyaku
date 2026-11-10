
'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, X } from 'lucide-react'
import {
    updateProjectCover,
    renameProject,
    updateProjectVisibility
} from './actions'

type ProjectVisibility = 'PUBLIC' | 'PRIVATE'

type ProjectCardEditorProps = {
    projectId: string
    projectName: string
    visibility: ProjectVisibility
}

export default function ProjectCardEditor({
    projectId,
    projectName,
    visibility
}: ProjectCardEditorProps) {
    const router = useRouter()
    const fileInputRef = useRef<HTMLInputElement>(null)

    const [isOpen, setIsOpen] = useState(false)
    const [name, setName] = useState(projectName)
    const [currentVisibility, setCurrentVisibility] = useState(visibility)
    const [coverFile, setCoverFile] = useState<File | null>(null)

    const [isSaving, setIsSaving] = useState(false)

    async function handleSaveChanges() {
        setIsSaving(true)

        try {
            if (name.trim() !== projectName) {
                const result = await renameProject(projectId, name)

                if ('error' in result) {
                    alert(result.error)
                    return
                }
            }

            if (currentVisibility !== visibility) {
                const result = await updateProjectVisibility(
                    projectId,
                    currentVisibility
                )

                if ('error' in result) {
                    alert(result.error)
                    return
                }
            }

            if (coverFile) {
                const result = await updateProjectCover(projectId, coverFile)

                if ('error' in result) {
                    alert(result.error)
                    return
                }
            }

            setCoverFile(null)
            setIsOpen(false)
            router.refresh()

        } catch (error) {
            console.error('Error updating project:', error)
            alert('An error occurred while updating the project.')
        } finally {
            setIsSaving(false)
        }
    }

    function closeSettings() {
        if (isSaving) return

        setName(projectName)
        setCurrentVisibility(visibility)
        setCoverFile(null)

        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }

        setIsOpen(false)
    }

    const hasChanges =
        name.trim() !== projectName ||
        currentVisibility !== visibility ||
        coverFile !== null

    return (
        <>
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                title="Edit project details"
                aria-label="Edit project details"
                className="absolute top-2 right-2 z-10 p-2 rounded-full bg-white text-gray-800 shadow-md hover:bg-gray-200"
            >
                <Pencil size={18} />
            </button>

            {isOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={closeSettings}
                >
                    <div
                        className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md flex flex-col gap-5"
                        onClick={(event) => event.stopPropagation()}
                    >

                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold">
                                Project settings
                            </h2>

                            <button
                                type="button"
                                onClick={closeSettings}
                                disabled={isSaving}
                                title="Close"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="font-medium">
                                Project name
                            </label>

                            <input
                                type="text"
                                value={name}
                                onChange={(event) => setName(event.target.value)}
                                disabled={isSaving}
                                className="min-w-0 border rounded-lg px-3 py-2"
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="font-medium">
                                Visibility
                            </label>

                            <select
                                value={currentVisibility}
                                onChange={(event) =>
                                    setCurrentVisibility(
                                        event.target.value as ProjectVisibility
                                    )
                                }
                                disabled={isSaving}
                                className="border rounded-lg px-3 py-2"
                            >
                                <option value="PRIVATE">Private</option>
                                <option value="PUBLIC">Public</option>
                            </select>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="font-medium">
                                Cover image
                            </label>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={(event) =>
                                    setCoverFile(event.target.files?.[0] ?? null)
                                }
                                className="hidden"
                            />

                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={isSaving}
                                className="border border-gray-300 rounded-lg px-4 py-2 hover:bg-gray-100 disabled:opacity-50"
                            >
                                Change cover
                            </button>

                            {coverFile && (
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-sm text-gray-500 truncate">
                                        {coverFile.name}
                                    </span>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setCoverFile(null)

                                            if (fileInputRef.current) {
                                                fileInputRef.current.value = ''
                                            }
                                        }}
                                        disabled={isSaving}
                                        aria-label="Remove selected cover"
                                    >
                                        <X size={18} />
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={closeSettings}
                                disabled={isSaving}
                                className="border border-gray-300 rounded-lg px-4 py-2 hover:bg-gray-100 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={handleSaveChanges}
                                disabled={isSaving || !hasChanges || !name.trim()}
                                className="bg-blue-600 text-white rounded-lg px-4 py-2 hover:bg-blue-700 disabled:opacity-50"
                            >
                                {isSaving ? 'Saving...' : 'Save changes'}
                            </button>
                        </div>

                    </div>
                </div>
            )}
        </>
    )
}
