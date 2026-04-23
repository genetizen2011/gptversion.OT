import Link from "next/link";
import Image from "next/image";
import { ChevronRight } from "lucide-react";
import { learnPages } from "@/lib/content/learn";

export default function LearnIndexPage() {
  return (
    <div className="space-y-4">
      <section className="overflow-hidden border border-white/8 bg-panel shadow-panel">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="p-6 lg:p-8">
            <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Learn</p>
            <h1 className="mt-3 text-3xl font-semibold text-foreground">CRISPR knowledge system</h1>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-secondary">
              Structured, literature-linked pages designed to travel with the analysis workflow so users can move between scoring decisions and mechanism-level understanding without losing context.
            </p>
          </div>
          <div className="relative min-h-[280px]">
            <Image
              src="/genome-platform-hero.png"
              alt="Genome editing visualization"
              fill
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-2">
        {learnPages.map((page) => (
          <Link
            key={page.slug}
            href={`/learn/${page.slug}`}
            className="border border-white/8 bg-panel p-5 shadow-panel transition-colors hover:border-white/15 hover:bg-white/[0.04]"
          >
            <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Learning module</p>
            <div className="mt-3 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-foreground">{page.title}</h2>
                <p className="mt-3 text-sm leading-7 text-secondary">{page.strapline}</p>
              </div>
              <ChevronRight className="mt-1 h-5 w-5 shrink-0 text-secondary" />
            </div>
          </Link>
        ))}
      </section>
    </div>
  );
}
