import { getPostBySlug } from "@/lib/placholderPost-data";

export const instant = false;

export default async function Page({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const post = await getPostBySlug(slug);

    if (!post) {
        return (
            <main>
                <h1>Post not found</h1>
            </main>
        );
    }

    return (
        <main>
            <h1>{post.title}</h1>
        </main>
    );
}