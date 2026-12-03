"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { SectionShell } from "@/components/site/section-shell";
import { cn } from "@/lib/utils";
import type { PortfolioContent } from "@/types/portfolio";

export function SkillsSection({ content }: { content: PortfolioContent }) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const categories = content.skillsByCategory.categories;
  const totalSkills = categories.reduce((sum, category) => sum + category.skills.length, 0);
  const isPtBr = content.locale === "pt-br";

  const visibleCategories = selectedCategory
    ? categories.filter((category) => category.name === selectedCategory)
    : categories;

  return (
    <SectionShell>
      <Reveal>
        <div>
          <h2 className="text-3xl font-semibold tracking-tight text-foreground">
            {content.skillsByCategory.title}
          </h2>
          <p className="mt-2 font-mono text-xs text-muted-foreground">
            {isPtBr
              ? `${categories.length} domínios · ${totalSkills} tecnologias`
              : `${categories.length} domains · ${totalSkills} technologies`}
          </p>
        </div>

        <div className="relative mt-6">
          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 -left-6 z-10 flex w-6 items-center justify-start pl-1 text-muted-foreground md:hidden"
          >
            <ChevronLeft className="h-4 w-4" />
          </span>

          <div
            role="group"
            aria-label={isPtBr ? "Filtrar por domínio técnico" : "Filter by technical domain"}
            className="-mx-6 flex flex-nowrap gap-2 overflow-x-auto px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
          >
            <button
              type="button"
              aria-pressed={selectedCategory === null}
              onClick={() => setSelectedCategory(null)}
              className={cn(
                "inline-flex min-h-9 shrink-0 items-center rounded-lg border px-3 py-1.5 font-mono text-xs whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                selectedCategory === null
                  ? "border-foreground/40 bg-foreground/10 font-semibold text-foreground"
                  : "border-border/80 bg-transparent text-muted-foreground hover:border-foreground/25 hover:text-foreground"
              )}
            >
              {isPtBr ? "Todos" : "All"}
            </button>

            {categories.map((category) => {
              const isSelected = selectedCategory === category.name;
              return (
                <button
                  key={category.name}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedCategory(isSelected ? null : category.name)}
                  className={cn(
                    "inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs whitespace-nowrap transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
                    isSelected
                      ? "border-foreground/40 bg-foreground/10 font-semibold text-foreground"
                      : "border-border/80 bg-transparent text-muted-foreground hover:border-foreground/25 hover:text-foreground"
                  )}
                >
                  <span>{category.name}</span>
                  <span className="text-[10px] text-muted-foreground">{category.skills.length}</span>
                </button>
              );
            })}
          </div>

          <span
            aria-hidden
            className="pointer-events-none absolute inset-y-0 -right-6 z-10 flex w-6 items-center justify-end pr-1 text-muted-foreground md:hidden"
          >
            <ChevronRight className="h-4 w-4" />
          </span>
        </div>
      </Reveal>

      <div
        className={cn(
          "mt-8 grid gap-4",
          visibleCategories.length === 1 ? "max-w-2xl grid-cols-1" : "md:grid-cols-2"
        )}
      >
        {visibleCategories.map((category) => {
          const originalIndex = categories.findIndex((item) => item.name === category.name);
          const indexLabel = String(originalIndex + 1).padStart(2, "0");

          return (
            <Reveal key={category.name} delay={selectedCategory ? 0 : 0.05 * originalIndex}>
              <article className="flex h-full flex-col rounded-2xl border border-border/70 bg-card/50 p-6 transition duration-200 hover:border-foreground/20">
                <div className="flex items-baseline justify-between gap-4">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-mono text-[11px] text-muted-foreground">{indexLabel}</span>
                    <h3 className="text-sm font-semibold tracking-[0.08em] text-foreground uppercase">
                      {category.name}
                    </h3>
                  </div>

                  <span className="font-mono text-[11px] text-muted-foreground">
                    {String(category.skills.length).padStart(2, "0")}
                  </span>
                </div>

                <ul className="mt-4 flex flex-wrap gap-2">
                  {category.skills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-lg px-3 py-1.5 font-mono text-xs whitespace-nowrap text-foreground/90 transition duration-150 hover:border-foreground/25"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          );
        })}
      </div>
    </SectionShell>
  );
}
