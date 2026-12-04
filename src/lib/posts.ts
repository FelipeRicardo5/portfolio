import { promises as fs } from "node:fs";
import path from "node:path";
import postsEn from "@/data/content/posts.en.json";
import postsPtBr from "@/data/content/posts.pt-br.json";
import type { Locale } from "@/types/portfolio";

const POSTS_DIR = path.join(process.cwd(), "src", "data", "content", "posts");

const postsByLocale: Record<Locale, Array<{ id: string }>> = {
  en: postsEn,
  "pt-br": postsPtBr,
};

export function getPostSlugs(locale: Locale): string[] {
  return postsByLocale[locale].map((post) => post.id);
}

export async function getPostBody(locale: Locale, slug: string): Promise<string | null> {
  try {
    return await fs.readFile(path.join(POSTS_DIR, `${slug}.${locale}.md`), "utf8");
  } catch {
    return null;
  }
}

export function getReadingTime(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
