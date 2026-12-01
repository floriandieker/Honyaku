
'use client'

import { Trash, Trash2, Pencil, Check, X, Plus, ImageIcon, ArrowLeft, Settings } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import ImageWithPlaceholder from "@/app/_components/ImageWithPlaceholder"
import { useRef, useState } from "react"
import { ProjectVisibility } from '@/app/generated/prisma/client'
import {
    renameProject,
    updateProjectVisibility,
    uploadPageImage,
    updatePage,
    deletePageFromDatabase,
    updatePageNumber,
    updateProjectOriginalLanguage
} from "./actions"
import { LANGUAGES } from "@/lib/languages"
import { updateProjectCover, deleteProject } from "../../actions"

type SavedPage = {
    id: string
    pageNumber: number
    imageUrl: string
    originalText: string
    translatedText: string
    translationLanguage: string
}

type ProjectEditorProps = {
    projectId: string
    projectName: string
    visibility: ProjectVisibility
    originalLanguage?: string | null
    initialPages: SavedPage[]
    coverImageUrl?: string | null
}

export default function ProjectEditor({
    projectId,
    projectName,
    visibility,
    originalLanguage = null,
    initialPages,
    coverImageUrl = null
}: ProjectEditorProps) {

    const [currentCoverImageUrl, setCurrentCoverImageUrl] = useState<string | null>(coverImageUrl)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)
    const [selectedPageImageUrl, setSelectedPageImageUrl] = useState<string | null>(null)
    const [selectedPageId, setSelectedPageId] = useState<string | null>(null)

    const [originalText, setOriginalText] = useState("")
    const [translatedText, setTranslatedText] = useState("")
    const [translationLanguage, setTranslationLanguage] = useState("EN")

    const [savedPages, setSavedPages] = useState<SavedPage[]>(initialPages)
    const [projectVisibility, setProjectVisibility] = useState(visibility)
    const [projectOriginalLanguage, setProjectOriginalLanguage] = useState(originalLanguage ?? "")

    const [isEditingProjectName, setIsEditingProjectName] = useState(false)
    const [editedProjectName, setEditedProjectName] = useState(projectName)
    const [currentProjectName, setCurrentProjectName] = useState(projectName)

    const [editingPageId, setEditingPageId] = useState<string | null>(null)
    const [editedPageNumber, setEditedPageNumber] = useState("")

    const [isSavingPage, setIsSavingPage] = useState(false)
    const [isDeletingProject, setIsDeletingProject] = useState(false)

    // Project settings window: edits happen on drafts until "Save changes"
    const [isSettingsOpen, setIsSettingsOpen] = useState(false)
    const [draftVisibility, setDraftVisibility] = useState(visibility)
    const [draftOriginalLanguage, setDraftOriginalLanguage] = useState(originalLanguage ?? "")
    const [isSavingSettings, setIsSavingSettings] = useState(false)

    const router = useRouter()

    const fileInputRef = useRef<HTMLInputElement>(null)

    // Creates the preview URL when the file is chosen (instead of in an effect) and frees
    // the previous one. `keepPreviewUrl` is used when the preview has just become the
    // displayed cover image, so that URL must stay valid.
    function changeSelectedFile(file: File | null, keepPreviewUrl = false) {
        if (previewUrl && !keepPreviewUrl) {
            URL.revokeObjectURL(previewUrl)
        }

        setSelectedFile(file)
        setPreviewUrl(file ? URL.createObjectURL(file) : null)
    }

    function selectCoverForViewing() {
        if (!currentCoverImageUrl) return

        setSelectedPageId("cover")
        setSelectedPageImageUrl(currentCoverImageUrl)
        changeSelectedFile(null)
        setOriginalText("")
        setTranslatedText("")

        if (fileInputRef.current) {
            fileInputRef.current.value = ""
        }
    }

    function selectPageForEditing(page: SavedPage) {
        setSelectedPageId(page.id)
        setSelectedPageImageUrl(page.imageUrl)

        changeSelectedFile(null)
        setOriginalText(page.originalText)
        setTranslatedText(page.translatedText)
        setTranslationLanguage(page.translationLanguage)

        if (fileInputRef.current) {
            fileInputRef.current.value = ""
        }
    }

    async function savePage() {
        if (selectedPageId === "cover") {
            if (!selectedFile) {
                alert("Please select a new cover image to update.")
                return
            }

            setIsSavingPage(true)

            try {
                const result = await updateProjectCover(projectId, selectedFile)

                if ("error" in result && result.error) {
                    alert(result.error)
                    return
                }

                if (previewUrl) {
                    setCurrentCoverImageUrl(previewUrl)
                }
                clearInput(true)
                alert("Cover updated successfully!")
            } catch (error) {
                console.error("Error updating cover:", error)
                alert("An error occurred while updating the cover.")
            } finally {
                setIsSavingPage(false)
            }
            return
        }

        if (!selectedPageId && !selectedFile) {
            alert("Please select an image.")
            return
        }

        setIsSavingPage(true)

        try {
            if (selectedPageId) {
                const result = await updatePage(
                    projectId,
                    selectedPageId,
                    selectedFile,
                    originalText,
                    translatedText,
                    translationLanguage
                )

                if ("error" in result) {
                    alert(result.error)
                    return
                }

                setSavedPages((prev) =>
                    prev.map((page) =>
                        page.id === selectedPageId ? result.page : page
                    )
                )

            } else if (selectedFile) {
                const result = await uploadPageImage(
                    projectId,
                    selectedFile,
                    originalText,
                    translatedText,
                    translationLanguage
                )

                if ("error" in result) {
                    alert(result.error)
                    return
                }

                setSavedPages((prev) => [...prev, result.page])
            }

            clearInput()

        } catch (error) {
            console.error("Error saving page:", error)
            alert("An error occurred while saving the page.")
        } finally {
            setIsSavingPage(false)
        }
    }

    async function deletePage(id: string) {
        const confirmed = confirm("Do you really want to delete this page?")

        if (!confirmed) return

        try {
            const result = await deletePageFromDatabase(projectId, id)

            if ("error" in result) {
                alert(result.error)
                return
            }

            setSavedPages((prev) =>
                prev.filter((page) => page.id !== id)
            )

            if (selectedPageId === id) {
                clearInput()
            }

            if (editingPageId === id) {
                setEditingPageId(null)
            }

        } catch (error) {
            console.error("Error deleting page:", error)
            alert("An error occurred while deleting the page.")
        }
    }

    async function savePageNumber(pageId: string) {
        const newNumber = Number(editedPageNumber)

        if (!Number.isInteger(newNumber) || newNumber < 1) {
            alert("Please enter a valid page number.")
            return
        }

        const numberAlreadyExists = savedPages.some(
            savedPage =>
                savedPage.id !== pageId &&
                savedPage.pageNumber === newNumber
        )

        if (numberAlreadyExists) {
            alert("This page number is already in use.")
            return
        }

        try {
            const result = await updatePageNumber(
                projectId,
                pageId,
                newNumber
            )

            if ("error" in result) {
                alert(result.error)
                return
            }

            setSavedPages(prev =>
                prev.map(savedPage =>
                    savedPage.id === pageId
                        ? { ...savedPage, pageNumber: result.pageNumber }
                        : savedPage
                )
            )

            setEditingPageId(null)

        } catch (error) {
            console.error("Error updating page number:", error)
            alert("An error occurred while updating the page number.")
        }
    }

    function clearInput(keepPreviewUrl = false) {
        changeSelectedFile(null, keepPreviewUrl)
        setSelectedPageId(null)
        setSelectedPageImageUrl(null)

        setOriginalText("")
        setTranslatedText("")
        setTranslationLanguage("EN")

        if (fileInputRef.current) {
            fileInputRef.current.value = ""
        }
    }

    async function saveProjectName() {
        const result = await renameProject(projectId, editedProjectName)

        if (result.error) {
            alert(result.error)
            return
        }

        setCurrentProjectName(editedProjectName.trim())
        setIsEditingProjectName(false)
    }

    async function handleDeleteProject() {
        const confirmed = window.confirm(
            `Are you sure you want to permanently delete "${currentProjectName}"? This action cannot be undone.`
        )

        if (!confirmed) return

        setIsDeletingProject(true)

        try {
            const result = await deleteProject(projectId)

            if ('error' in result) {
                alert(result.error)
                return
            }

            router.push('/projects/my-projects')
        } catch (error) {
            console.error('Error deleting project:', error)
            alert('An error occurred while deleting the project.')
        } finally {
            setIsDeletingProject(false)
        }
    }

    function openSettings() {
        setDraftVisibility(projectVisibility)
        setDraftOriginalLanguage(projectOriginalLanguage)
        setIsSettingsOpen(true)
    }

    function closeSettings() {
        if (isSavingSettings || isDeletingProject) return
        setIsSettingsOpen(false)
    }

    async function saveSettings() {
        setIsSavingSettings(true)

        try {
            if (draftVisibility !== projectVisibility) {
                const result = await updateProjectVisibility(projectId, draftVisibility)

                if (result.error) {
                    alert(result.error)
                    return
                }

                setProjectVisibility(draftVisibility)
            }

            if (draftOriginalLanguage !== projectOriginalLanguage) {
                const result = await updateProjectOriginalLanguage(
                    projectId,
                    draftOriginalLanguage || null
                )

                if (result.error) {
                    alert(result.error)
                    return
                }

                setProjectOriginalLanguage(draftOriginalLanguage)
            }

            setIsSettingsOpen(false)
        } catch (error) {
            console.error('Error saving project settings:', error)
            alert('An error occurred while saving the settings.')
        } finally {
            setIsSavingSettings(false)
        }
    }

    return (
        <main className="flex-1 min-w-0 p-2">
            <div className="flex items-center justify-between gap-2 p-2">
                <Link
                    href="/projects/my-projects"
                    title="Back to projects"
                    aria-label="Back to projects"
                    className="flex items-center gap-2 w-fit text-gray-700 hover:text-green-600"
                >
                    <ArrowLeft size={20} />
                    <span>Projects</span>
                </Link>

                <button
                    type="button"
                    onClick={openSettings}
                    title="Project settings"
                    className="flex items-center gap-2 border border-gray-300 rounded-lg px-3 py-2 text-gray-700 hover:bg-gray-100"
                >
                    <Settings size={18} />
                    <span>Settings</span>
                </button>
            </div>

            {isSettingsOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                    onClick={closeSettings}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="project-settings-title"
                        className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md flex flex-col gap-5"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <div className="flex items-center justify-between">
                            <h2 id="project-settings-title" className="text-xl font-bold">
                                Project settings
                            </h2>

                            <button
                                type="button"
                                onClick={closeSettings}
                                title="Close"
                                aria-label="Close"
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label htmlFor="project-visibility" className="font-medium">
                                Visibility
                            </label>

                            <select
                                id="project-visibility"
                                value={draftVisibility}
                                onChange={(e) =>
                                    setDraftVisibility(e.target.value as ProjectVisibility)
                                }
                                disabled={isSavingSettings}
                                className="border rounded-lg px-3 py-2"
                            >
                                <option value="PRIVATE">Private</option>
                                <option value="PUBLIC">Public</option>
                            </select>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label htmlFor="original-language" className="font-medium">
                                Original language
                            </label>

                            <select
                                id="original-language"
                                value={draftOriginalLanguage}
                                onChange={(e) => setDraftOriginalLanguage(e.target.value)}
                                disabled={isSavingSettings}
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

                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={closeSettings}
                                disabled={isSavingSettings}
                                className="border border-gray-300 rounded-lg px-4 py-2 hover:bg-gray-100 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                onClick={saveSettings}
                                disabled={
                                    isSavingSettings ||
                                    (draftVisibility === projectVisibility &&
                                        draftOriginalLanguage === projectOriginalLanguage)
                                }
                                className="bg-green-600 text-white rounded-lg px-4 py-2 font-bold hover:bg-green-700 disabled:opacity-50"
                            >
                                {isSavingSettings ? 'Saving...' : 'Save changes'}
                            </button>
                        </div>

                        <div className="border-t border-red-300 pt-4 flex flex-col gap-3">
                            <h3 className="font-bold text-red-600">
                                Danger zone
                            </h3>

                            <p className="text-sm text-gray-500">
                                Permanently delete this project. This action cannot be undone.
                            </p>

                            <button
                                type="button"
                                onClick={handleDeleteProject}
                                disabled={isDeletingProject || isSavingSettings}
                                className="flex items-center justify-center gap-2 bg-red-600 text-white rounded-lg px-4 py-2 font-bold hover:bg-red-700 disabled:opacity-50"
                            >
                                <Trash2 size={18} />
                                {isDeletingProject ? 'Deleting...' : 'Delete project'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex flex-col items-center justify-center w-full gap-2.5">

                <div className="flex items-center gap-2">
                    {isEditingProjectName ? (
                        <div className="flex items-center gap-2">
                            <input
                                type="text"
                                value={editedProjectName}
                                onChange={(e) => setEditedProjectName(e.target.value)}
                                className="border-2 rounded p-1"
                            />

                            <button
                                type="button"
                                onClick={saveProjectName}
                                className="bg-green-600 hover:bg-green-700 text-white rounded p-2"
                            >
                                <Check size={20} />
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setEditedProjectName(currentProjectName)
                                    setIsEditingProjectName(false)
                                }}
                                className="bg-red-600 hover:bg-red-700 text-white rounded p-2"
                            >
                                <X size={20} />
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-2 text-3xl">
                            <h1>{currentProjectName}</h1>

                            <button
                                type="button"
                                onClick={() => setIsEditingProjectName(true)}
                                aria-label="Rename project"
                            >
                                <Pencil size={18} />
                            </button>
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-2 p-4">
                    <label htmlFor="translation-language" className="font-medium">
                        Translate to
                    </label>

                    <select
                        id="translation-language"
                        value={translationLanguage}
                        onChange={(e) => setTranslationLanguage(e.target.value)}
                        className="border-2 rounded p-2"
                    >
                        {LANGUAGES.map((language) => (
                            <option key={language.code} value={language.code}>
                                {language.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex gap-2.5 p-4">
                    <label
                        htmlFor="page-upload"
                        className="flex w-160 h-150 border-2 items-center justify-center overflow-hidden relative cursor-pointer"
                    >
                        {previewUrl || selectedPageImageUrl ? (
                            <ImageWithPlaceholder
                                src={previewUrl ?? selectedPageImageUrl ?? ""}
                                wrapperClassName="w-full h-full"
                                className="w-full h-full object-contain"
                                placeholder={<ImageIcon size={48} />}
                            />
                        ) : (
                            <div className="flex items-center gap-2">
                                <span className="font-bold text-4xl">+</span>
                                <span>Add a page</span>
                            </div>
                        )}

                        <input
                            ref={fileInputRef}
                            id="page-upload"
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) => changeSelectedFile(e.target.files?.[0] ?? null)}
                            className="hidden"
                        />
                    </label>

                    <div className="flex gap-2">
                        <textarea
                            placeholder={selectedPageId === "cover" ? "Cover has no text" : "Original text"}
                            value={originalText}
                            onChange={(e) => setOriginalText(e.target.value)}
                            disabled={selectedPageId === "cover"}
                            className={`border-2 w-85 p-4 ${selectedPageId === "cover" ? "bg-gray-100 cursor-not-allowed" : ""}`}
                        />

                        <textarea
                            placeholder={selectedPageId === "cover" ? "Cover has no text" : "Translation"}
                            value={translatedText}
                            onChange={(e) => setTranslatedText(e.target.value)}
                            disabled={selectedPageId === "cover"}
                            className={`border-2 w-85 p-4 ${selectedPageId === "cover" ? "bg-gray-100 cursor-not-allowed" : ""}`}
                        />
                    </div>
                </div>

                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={savePage}
                        disabled={isSavingPage}
                        className="bg-green-600 hover:bg-green-700 text-white w-28 rounded-lg font-bold disabled:opacity-50"
                    >
                        {isSavingPage
                            ? "Saving..."
                            : selectedPageId === "cover"
                                ? "Update cover"
                                : selectedPageId
                                    ? "Update page"
                                    : "Add page"}
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            if (selectedPageId && selectedPageId !== "cover") {
                                deletePage(selectedPageId)
                            }
                        }}
                        disabled={!selectedPageId || selectedPageId === "cover"}
                        title={
                            !selectedPageId || selectedPageId === "cover"
                                ? "Select a page to delete it"
                                : "Delete the selected page"
                        }
                        className="bg-red-600 hover:bg-red-700 text-white flex items-center gap-1 rounded-lg p-2 font-bold disabled:opacity-40 disabled:hover:bg-red-600"
                    >
                        <Trash />
                        <span>Delete page</span>
                    </button>
                </div>

                {/* Page preview: centered below the edit area, horizontally scrollable when it overflows.
                    `w-max mx-auto` centers the row while it fits; once it is wider than the container,
                    the wrapper scrolls instead (justify-center would clip the first pages). */}
                <div className="w-full mt-4 overflow-x-auto pb-3">
                    <div className="flex w-max mx-auto gap-4 px-4 [&>*]:shrink-0">

                        {currentCoverImageUrl && (
                            <div className="flex flex-col items-center gap-2 w-40">
                                <ImageWithPlaceholder
                                    src={currentCoverImageUrl}
                                    onClick={selectCoverForViewing}
                                    className="w-full h-full object-contain"
                                    placeholder={<ImageIcon size={32} />}
                                    wrapperClassName={`w-full h-48 border-2 rounded cursor-pointer ${
                                        selectedPageId === "cover"
                                            ? "border-blue-500"
                                            : ""
                                    }`}
                                />

                                <div className="flex items-center gap-2">
                                    <p className="font-bold">Cover</p>
                                </div>
                            </div>
                        )}

                        {[...savedPages]
                            .sort((a, b) => a.pageNumber - b.pageNumber)
                            .map((page) => (
                                <div
                                    key={page.id}
                                    className="flex flex-col items-center gap-2 w-40"
                                >
                                    <ImageWithPlaceholder
                                        src={page.imageUrl}
                                        onClick={() => selectPageForEditing(page)}
                                        className="w-full h-full object-contain"
                                        placeholder={<ImageIcon size={32} />}
                                        wrapperClassName={`w-full h-48 border-2 rounded cursor-pointer ${
                                            selectedPageId === page.id
                                                ? "border-blue-500"
                                                : ""
                                        }`}
                                    />

                                    <div className="flex items-center gap-2">
                                        {editingPageId === page.id ? (
                                            <>
                                                <input
                                                    type="number"
                                                    value={editedPageNumber}
                                                    onChange={(e) => setEditedPageNumber(e.target.value)}
                                                    className="border-2 rounded w-16 p-1"
                                                />

                                                <button
                                                    type="button"
                                                    onClick={() => savePageNumber(page.id)}
                                                    aria-label="Save page number"
                                                >
                                                    <Check size={16} />
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => setEditingPageId(null)}
                                                    aria-label="Cancel editing"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <p className="font-bold">
                                                    Page {page.pageNumber}
                                                </p>

                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setEditingPageId(page.id)
                                                        setEditedPageNumber(String(page.pageNumber))
                                                    }}
                                                    aria-label="Rename page"
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                            </>
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => deletePage(page.id)}
                                        className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg"
                                    >
                                        <Trash />
                                    </button>
                                </div>
                            ))}

                        {/* Add new page */}
                        <button
                            type="button"
                            onClick={() => {
                                clearInput()
                                fileInputRef.current?.click()
                            }}
                            className="flex flex-col items-center justify-center gap-2 w-40 h-64 border-2 border-dashed rounded-lg text-gray-500 hover:text-gray-800 hover:border-gray-500"
                            aria-label="Add a new page"
                        >
                            <Plus size={40} />
                            <span className="font-bold">Add page</span>
                        </button>

                    </div>
                </div>


            </div>
        </main>
    )
}
