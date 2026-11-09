import { string } from "yup";

export type Post = {
  slug: string;
  title: string;
  content: string;
  created_at: string;
};

const posts: Post[] = [
    { slug: "mein-erster-post",
        title: "Mein erster Post",
        content: "Hallo Community!",
        created_at: "20.10",
    },
  { slug: 'zweiter-post',
    title: 'Zweiter Post',
    content: 'Noch ein Beitrag.',
    created_at: "21.10",
    },
];


export async function getPostBySlug(slug: string) {
  return posts.find((p) => p.slug === slug) ?? null;
}

export async function getAllPosts() {
  return posts;
}
