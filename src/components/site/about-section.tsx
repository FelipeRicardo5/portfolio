import Image from "next/image";
import { Reveal } from "@/components/motion/reveal";
import { SectionShell } from "@/components/site/section-shell";
import type { PortfolioContent } from "@/types/portfolio";

export function AboutSection({ content }: { content: PortfolioContent }) {
  return (
    <SectionShell>
      <Reveal>
        <div className="flex items-center gap-3">
          <h2 className="text-3xl font-semibold tracking-tight text-foreground">{content.about.title}</h2>
          <Image
            src="/bandeira-pernambuco.png"
            alt={content.locale === "pt-br" ? "Bandeira de Pernambuco" : "Flag of Pernambuco"}
            width={32}
            height={22}
            className="rounded-[2px] object-cover"
          />
        </div>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-muted-foreground">{content.about.body}</p>
      </Reveal>
    </SectionShell>
  );
}
