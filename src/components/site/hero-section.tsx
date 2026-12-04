"use client";

import { motion } from "framer-motion";
import { Mail } from "lucide-react";
import Image from "next/image";
import { usePanel } from "@/components/site/panel-context";
import { Button } from "@/components/ui/button";
import type { PortfolioContent } from "@/types/portfolio";

export function HeroSection({ content }: { content: PortfolioContent }) {
  const { setActivePanel } = usePanel();

  return (
    <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-6 pb-16 pt-18 md:grid-cols-[1.1fr_0.9fr] md:px-10 md:pb-24 md:pt-24">
      <motion.div
        initial={{ opacity: 0, y: 26 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.2, 0.65, 0.3, 0.9] }}
      >
        <p className="mb-4 text-xs font-semibold tracking-[0.24em] text-muted-foreground uppercase">{content.hero.role}</p>
        <div className="flex flex-wrap items-end gap-4">
          <div className="flex items-center gap-2">
            <div className="group relative h-24 w-24 overflow-hidden rounded-2xl border border-border shadow-soft">
              <Image
                src="/profile.jpg"
                alt="Felipe Ricardo profile drawing"
                fill
                sizes="96px"
                className="object-cover transition-opacity duration-300 group-hover:opacity-0"
                priority
              />
              <Image
                src="/profile.png"
                alt="Felipe Ricardo profile"
                fill
                sizes="96px"
                className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                priority
              />
            </div>
            <div className="flex flex-col items-start gap-2.5">
              <div className="flex items-center gap-3.5">
                <a
                  href={content.socialLinks.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className="text-muted-foreground transition hover:text-foreground"
                >
                  <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]">
                    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                  </svg>
                </a>
                <a
                  href={content.socialLinks.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="text-muted-foreground transition hover:text-foreground"
                >
                  <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                  </svg>
                </a>
                <a
                  href={content.socialLinks.x}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="X"
                  className="text-muted-foreground transition hover:text-foreground"
                >
                  <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]">
                    <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
                  </svg>
                </a>
                <a
                  href={`mailto:${content.socialLinks.email}`}
                  aria-label="Email"
                  className="text-muted-foreground transition hover:text-foreground"
                >
                  <Mail aria-hidden className="h-[18px] w-[18px]" />
                </a>
              </div>
              <p aria-hidden className="hidden items-center gap-1 font-mono text-[11px] text-muted-foreground sm:flex">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 12H6" />
                  <path d="M12 6l-6 6 6 6" />
                </svg>
                {content.locale === "pt-br" ? "passe o mouse aqui!" : "hover here!"}
              </p>
            </div>
          </div>
          <h1 className="max-w-xl text-5xl leading-[1.02] font-semibold tracking-tight text-foreground sm:text-6xl">
            {content.hero.name}
          </h1>
        </div>
        <p className="mt-6 max-w-2xl text-2xl leading-tight font-medium text-foreground/92 sm:text-3xl">
          {content.hero.headline}
        </p>
        <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground">{content.hero.subheadline}</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button onClick={() => setActivePanel("projects")} className="font-mono">
            <span aria-hidden className="mr-2 text-white/70">
              {">"}
            </span>
            {content.hero.primaryCta}
          </Button>
        </div>
      </motion.div>

      
    </section>
  );
}