// Project URLs use the short project number (/projects/12).
// Old links with the long internal id still resolve (and get redirected).
export function isProjectNumber(slug: string): boolean {
    return /^\d{1,9}$/.test(slug)
}

export function projectWhere(slug: string): { number: number } | { id: string } {
    return isProjectNumber(slug) ? { number: Number(slug) } : { id: slug }
}
