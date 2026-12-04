import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Newspaper } from "lucide-react";
import { ArticleBody } from "@/components/site/article-body";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { portfolioContent } from "@/data/portfolio-content";
import { isLocale } from "@/lib/i18n";
import { getPostBody, getPostSlugs, getReadingTime } from "@/lib/posts";
import { locales } from "@/types/portfolio";

type ArticleParams = Promise<{ locale: string; slug: string }>;

export function generateStaticParams() {
  return locales.flatMap((locale) => getPostSlugs(locale).map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: { params: ArticleParams }): Promise<Metadata> {
  const { locale, slug } = await params;

  if (!isLocale(locale)) {
    return {};
  }

  const post = portfolioContent[locale].posts.items.find((item) => item.id === slug);

  if (!post) {
    return {};
  }

  const url = `/${locale}/posts/${slug}`;

  return {
    title: post.title,
    description: post.summary,
    alternates: {
      canonical: url,
      languages: {
        en: `/en/posts/${slug}`,
        "pt-BR": `/pt-br/posts/${slug}`,
      },
    },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.summary,
      url,
      publishedTime: post.publishedAt,
      ...(post.image ? { images: [post.image] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.summary,
      ...(post.image ? { images: [post.image] } : {}),
    },
  };
}

export default async function ArticlePage({ params }: { params: ArticleParams }) {
  const { locale, slug } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  const content = portfolioContent[locale];
  const post = content.posts.items.find((item) => item.id === slug);

  if (!post) {
    notFound();
  }

  const markdown = await getPostBody(locale, slug);

  if (!markdown) {
    notFound();
  }

  const readingTime = getReadingTime(markdown);
  const formattedDate = new Date(post.publishedAt).toLocaleDateString(locale === "pt-br" ? "pt-BR" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    datePublished: post.publishedAt,
    inLanguage: locale === "pt-br" ? "pt-BR" : "en",
    mainEntityOfPage: `https://felipericardo.dev/${locale}/posts/${slug}`,
    ...(post.image ? { image: post.image } : {}),
    author: {
      "@type": "Person",
      name: "Felipe Ricardo",
      url: "https://felipericardo.dev",
    },
  };

  return (
    <div lang={locale === "pt-br" ? "pt-BR" : "en"}>
      <SiteHeader locale={locale} content={content} />
      <main className="mx-auto w-full max-w-3xl px-6 py-12 md:px-10 md:py-16">
        <Link
          href={`/${locale}#posts`}
          className="inline-flex items-center gap-1.5 font-mono text-[12px] text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {content.posts.backToArticlesLabel}
        </Link>

        <p className="mt-8 font-mono text-[11px] text-muted-foreground">
          <span className="text-accent-blue">GET</span> /posts/{post.id}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">{post.title}</h1>
        <p className="mt-3 font-mono text-[11.5px] text-muted-foreground">
          {formattedDate} · {readingTime} {locale === "pt-br" ? "min de leitura" : "min read"}
        </p>

        {post.image ? (
          <div className="relative mt-8 aspect-[16/9] w-full overflow-hidden rounded-xl border border-border">
            <Image
              src={post.image}
              alt={post.title}
              fill
              sizes="(min-width: 768px) 768px, 100vw"
              className="object-cover"
              priority
            />
          </div>
        ) : null}

        <div className="mt-10">
          <ArticleBody markdown={markdown} />
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border/80 pt-6 font-mono text-[11.5px]">
          <a
            href={post.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-accent-green transition hover:text-accent-cyan"
          >
            <Newspaper className="h-3.5 w-3.5" />
            {content.posts.viewOnLinkedInLabel}
          </a>
          <Link
            href={`/${locale}#posts`}
            className="text-muted-foreground transition hover:text-foreground"
          >
            {content.posts.backToArticlesLabel}
          </Link>
        </div>
      </main>
      <SiteFooter content={content} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
