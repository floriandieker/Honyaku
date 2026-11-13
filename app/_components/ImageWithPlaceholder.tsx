"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

type ImageWithPlaceholderProps = {
    src: string
    className?: string
    wrapperClassName?: string
    placeholder: ReactNode
    onClick?: () => void
}

// Shows `placeholder` (e.g. an icon) until the image has loaded, so no alt text
// or broken-image box flashes while loading. Stays on the placeholder on error.
export default function ImageWithPlaceholder({
    src,
    className = "",
    wrapperClassName = "",
    placeholder,
    onClick,
}: ImageWithPlaceholderProps) {
    const imgRef = useRef<HTMLImageElement>(null)
    // Remember which src finished loading, so a new src shows the placeholder immediately
    const [loadedSrc, setLoadedSrc] = useState<string | null>(null)
    const loaded = loadedSrc === src

    useEffect(() => {
        // Image may already be loaded from cache before hydration
        const img = imgRef.current
        if (img?.complete && img.naturalWidth > 0) setLoadedSrc(src)
    }, [src])

    return (
        <span
            onClick={onClick}
            className={`relative inline-flex items-center justify-center ${wrapperClassName}`}
        >
            {!loaded && (
                <span className="absolute inset-0 flex items-center justify-center text-gray-400">
                    {placeholder}
                </span>
            )}
            <img
                ref={imgRef}
                src={src}
                alt=""
                onLoad={() => setLoadedSrc(src)}
                onError={() => setLoadedSrc(null)}
                className={`${className} transition-opacity ${loaded ? "opacity-100" : "opacity-0"}`}
            />
        </span>
    )
}
