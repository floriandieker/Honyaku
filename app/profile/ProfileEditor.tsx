
'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, Check, X, CircleUser } from 'lucide-react'
import ImageWithPlaceholder from "@/app/_components/ImageWithPlaceholder"
import {
    updateProfileField,
    updateProfileImage
} from './actions'

type ProfileEditorProps = {
    username: string
    email: string
    profileImageUrl: string | null
}

type EditableField = 'username' | 'email'

export default function ProfileEditor({
    username,
    email,
    profileImageUrl
}: ProfileEditorProps) {

    const router = useRouter()
    const fileInputRef = useRef<HTMLInputElement>(null)

    const [currentUsername, setCurrentUsername] = useState(username)
    const [currentEmail, setCurrentEmail] = useState(email)

    const [editingField, setEditingField] = useState<EditableField | null>(null)
    const [editedValue, setEditedValue] = useState('')

    const [currentImageUrl, setCurrentImageUrl] = useState(profileImageUrl)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)
    const [previewUrl, setPreviewUrl] = useState<string | null>(null)

    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        if (!selectedFile) {
            setPreviewUrl(null)
            return
        }

        const url = URL.createObjectURL(selectedFile)
        setPreviewUrl(url)

        return () => {
            URL.revokeObjectURL(url)
        }
    }, [selectedFile])

    function startEditing(field: EditableField) {
        setEditingField(field)
        setEditedValue(
            field === 'username' ? currentUsername : currentEmail
        )
    }

    function cancelEditing() {
        setEditingField(null)
        setEditedValue('')
    }

    async function saveField(field: EditableField) {
        setIsSaving(true)

        try {
            const result = await updateProfileField(field, editedValue)

            if ('error' in result) {
                alert(result.error)
                return
            }

            if (field === 'username') {
                setCurrentUsername(result.value)
            } else {
                setCurrentEmail(result.value)
            }

            setEditingField(null)
            setEditedValue('')

            router.refresh()

        } catch (error) {
            console.error('Error saving profile field:', error)
            alert('An error occurred while saving your changes.')
        } finally {
            setIsSaving(false)
        }
    }

    function selectProfileImage(file: File | null) {
        if (!file) return

        setSelectedFile(file)
    }

    function cancelProfileImage() {
        setSelectedFile(null)

        if (fileInputRef.current) {
            fileInputRef.current.value = ''
        }
    }

    async function saveProfileImage() {
        if (!selectedFile) return

        setIsSaving(true)

        try {
            const result = await updateProfileImage(selectedFile)

            if ('error' in result) {
                alert(result.error)
                return
            }

            setCurrentImageUrl(result.imageUrl)
            cancelProfileImage()

            router.refresh()

        } catch (error) {
            console.error('Error saving profile image:', error)
            alert('An error occurred while saving the profile image.')
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <main className="flex-1 p-4">
            <div className="flex flex-col items-center gap-8 w-full">

                <h1 className="text-2xl font-bold">
                    My Profile
                </h1>

                {/* Profile image */}
                <div className="flex flex-col items-center gap-3">

                    <div className="relative w-36 h-36">

                        {previewUrl || currentImageUrl ? (
                            <ImageWithPlaceholder
                                src={previewUrl ?? currentImageUrl ?? ''}
                                wrapperClassName="w-full h-full"
                                className="w-full h-full rounded-full object-cover border-2"
                                placeholder={<CircleUser size={64} />}
                            />
                        ) : (
                            <div className="w-full h-full rounded-full border-2 flex items-center justify-center text-4xl font-bold">
                                {currentUsername.charAt(0).toUpperCase()}
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isSaving}
                            aria-label="Change profile picture"
                            className="absolute bottom-0 right-0 bg-white border rounded-full p-2 shadow"
                        >
                            <Pencil size={18} />
                        </button>

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={(e) =>
                                selectProfileImage(e.target.files?.[0] ?? null)
                            }
                            className="hidden"
                        />

                    </div>

                    <p className="text-sm text-gray-500">
                        JPG, PNG or WEBP. Maximum 6 MB.
                    </p>

                    {selectedFile && (
                        <div className="flex items-center gap-2">

                            <button
                                type="button"
                                onClick={saveProfileImage}
                                disabled={isSaving}
                                className="bg-green-600 hover:bg-green-700 text-white rounded p-2 disabled:opacity-50"
                                aria-label="Save profile picture"
                            >
                                <Check size={20} />
                            </button>

                            <button
                                type="button"
                                onClick={cancelProfileImage}
                                disabled={isSaving}
                                className="bg-red-600 hover:bg-red-700 text-white rounded p-2 disabled:opacity-50"
                                aria-label="Cancel profile picture change"
                            >
                                <X size={20} />
                            </button>

                        </div>
                    )}

                </div>

                {/* Username */}
                <div className="flex flex-col gap-2 w-full max-w-md">

                    <label className="font-bold">
                        Username
                    </label>

                    {editingField === 'username' ? (
                        <div className="flex items-center gap-2">

                            <input
                                type="text"
                                value={editedValue}
                                onChange={(e) => setEditedValue(e.target.value)}
                                className="border-2 rounded p-2 flex-1 min-w-0"
                                disabled={isSaving}
                            />

                            <button
                                type="button"
                                onClick={() => saveField('username')}
                                disabled={isSaving}
                                className="bg-green-600 hover:bg-green-700 text-white rounded p-2 disabled:opacity-50"
                                aria-label="Save username"
                            >
                                <Check size={20} />
                            </button>

                            <button
                                type="button"
                                onClick={cancelEditing}
                                disabled={isSaving}
                                className="bg-red-600 hover:bg-red-700 text-white rounded p-2 disabled:opacity-50"
                                aria-label="Cancel username editing"
                            >
                                <X size={20} />
                            </button>

                        </div>
                    ) : (
                        <div className="flex items-center gap-2">

                            <p className="border-2 rounded p-2 flex-1 min-w-0">
                                {currentUsername}
                            </p>

                            <button
                                type="button"
                                onClick={() => startEditing('username')}
                                aria-label="Edit username"
                            >
                                <Pencil size={18} />
                            </button>

                        </div>
                    )}

                </div>

                {/* Email */}
                <div className="flex flex-col gap-2 w-full max-w-md">

                    <label className="font-bold">
                        Email
                    </label>

                    {editingField === 'email' ? (
                        <div className="flex items-center gap-2">

                            <input
                                type="email"
                                value={editedValue}
                                onChange={(e) => setEditedValue(e.target.value)}
                                className="border-2 rounded p-2 flex-1 min-w-0"
                                disabled={isSaving}
                            />

                            <button
                                type="button"
                                onClick={() => saveField('email')}
                                disabled={isSaving}
                                className="bg-green-600 hover:bg-green-700 text-white rounded p-2 disabled:opacity-50"
                                aria-label="Save email"
                            >
                                <Check size={20} />
                            </button>

                            <button
                                type="button"
                                onClick={cancelEditing}
                                disabled={isSaving}
                                className="bg-red-600 hover:bg-red-700 text-white rounded p-2 disabled:opacity-50"
                                aria-label="Cancel email editing"
                            >
                                <X size={20} />
                            </button>

                        </div>
                    ) : (
                        <div className="flex items-center gap-2">

                            <p className="border-2 rounded p-2 flex-1 min-w-0">
                                {currentEmail}
                            </p>

                            <button
                                type="button"
                                onClick={() => startEditing('email')}
                                aria-label="Edit email"
                            >
                                <Pencil size={18} />
                            </button>

                        </div>
                    )}

                </div>

            </div>
        </main>
    )
}
