
'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { FolderCog, X, Trash2 } from 'lucide-react'
import {
    updateProjectCover,
    renameProject,
    updateProjectVisibility,
    deleteProject
} from './actions'
import { updateProjectOriginalLanguage } from './[slug]/edit/actions'
import { LANGUAGES } from '@/lib/languages'

type ProjectVisibility = 'PUBLIC' | 'PRIVATE'

type ProjectCardEditorProps = {
    projectId: string
    projectName: string
    visibility: ProjectVisibility
    originalLanguage: string | null
}

export default function ProjectCardEditor({
    projectId,
    projectName,
    visibility,
    originalLanguage
}: ProjectCardEditorProps) {
    const router = useRouter()
    const fileInputRef = useRef<HTMLInputElement>(null)

    const [isOpen, setIsOpen] = useState(false)
    const [name, setName] = useState(projectName)
    const [currentVisibility, setCurrentVisibility] = useState(visibility)
    const [currentOriginalLanguage, setCurrentOriginalLanguage] = useState(originalLanguage ?? '')
    const [coverFile, setCoverFile] = useState<File | null>(null)

    const [isSaving, setIsSaving] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)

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

            if (currentOriginalLanguage !== (originalLanguage ?? '')) {
                const result = await updateProjectOriginalLanguage(
                    projectId,
                    currentOriginalLanguage || null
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

    async function handleDeleteProject() {
        const confirmed = window.confirm(
            `Are you sure you want to permanently delete "${projectName}"? This action cannot be undone.`
        )

        if (!confirmed) return

        setIsDeleting(true)

        try {
            const result = await deleteProject(projectId)

            if ('error' in result) {
                alert(result.error)
                return
            }

            alert('Project successfully deleted.')

            setIsOpen(false)
            router.refresh()

        } catch (error) {
            console.error('Error deleting project:', error)
            alert('An error occurred while deleting the project.')
        } finally {
            setIsDeleting(false)
        }
    }

    function closeSettings() {
        if (isSaving || isDeleting) return

        setName(projectName)
        setCurrentVisibility(visibility)
        setCurrentOriginalLanguage(originalLanguage ?? '')
        setCoverFile(null)

        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }

        setIsOpen(false)
    }

    const isBusy = isSaving || isDeleting

    const hasChanges =
        name.trim() !== projectName ||
        currentVisibility !== visibility ||
        currentOriginalLanguage !== (originalLanguage ?? '') ||
        coverFile !== null

    return (
        <>
            <button
                type="button"
                onClick={() => setIsOpen(true)}
                title="Edit project details"
                aria-label="Edit project details"
                className="absolute top-2 right-2 z-10 p-2 rounded-full bg-white text-gray-800 shadow-md hover:bg-gray-200 hover:cursor-pointer"
            >
                <FolderCog size={18} />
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
                                disabled={isBusy}
                                title="Close"
                                className="hover:cursor-pointer disabled:cursor-not-allowed"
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
                                disabled={isBusy}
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
                                disabled={isBusy}
                                className="border rounded-lg px-3 py-2"
                            >
                                <option value="PRIVATE">Private</option>
                                <option value="PUBLIC">Public</option>
                            </select>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label htmlFor={`original-language-${projectId}`} className="font-medium">
                                Original language
                            </label>

                            <select
                                id={`original-language-${projectId}`}
                                value={currentOriginalLanguage}
                                onChange={(event) =>
                                    setCurrentOriginalLanguage(event.target.value)
                                }
                                disabled={isBusy}
                                className="border rounded-lg px-3 py-2"
                            >
                                <option value="">Not set</option>
                                {LANGUAGES.map((language) => (
                                    <option key={language.code} value={language.code}>
                                        {language.name}
                                    </option>
                                ))}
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
                                disabled={isBusy}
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
                                        disabled={isBusy}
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
                                disabled={isBusy}
                                className="border border-gray-300 rounded-lg px-4 py-2 hover:bg-gray-100 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={handleSaveChanges}
                                disabled={isBusy || !hasChanges || !name.trim()}
                                className="bg-green-600 text-white rounded-lg px-4 py-2 hover:bg-green-700 disabled:opacity-50"
                            >
                                {isSaving ? 'Saving...' : 'Save changes'}
                            </button>
                        </div>

                        <div className="border-t border-red-300 pt-4 flex flex-col gap-3">
                            <h3 className="font-bold text-red-600">
                                Danger Zone
                            </h3>

                            <p className="text-sm text-gray-500">
                                Permanently delete this project. This action cannot be undone.
                            </p>

                            <button
                                type="button"
                                onClick={handleDeleteProject}
                                disabled={isBusy}
                                className="flex items-center justify-center gap-2 bg-red-600 text-white rounded-lg px-4 py-2 hover:bg-red-700 disabled:opacity-50"
                            >
                                <Trash2 size={18} />
                                {isDeleting ? 'Deleting...' : 'Delete project'}
                            </button>
                        </div>

                    </div>
                </div>
            )}
        </>
    )
}
