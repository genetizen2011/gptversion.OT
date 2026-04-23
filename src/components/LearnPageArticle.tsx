import Image from "next/image";
import type { LearnPageContent } from "@/lib/analysis/types";
import { InsightCard } from "./InsightCard";
import { ReferencePanel } from "./ReferencePanel";

export function LearnPageArticle({ page }: { page: LearnPageContent }) {
  return (
    <div className="space-y-4">
      <section className="overflow-hidden border border-white/8 bg-panel shadow-panel">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.85fr]">
          <div className="p-6 lg:p-8">
            <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Learn</p>
            <h1 className="mt-3 text-3xl font-semibold text-foreground">{page.title}</h1>
            <p className="mt-4 max-w-3xl text-base leading-7 text-secondary">{page.strapline}</p>
            <div className="mt-6 border border-white/8 bg-white/[0.03] p-4">
              <p className="text-[11px] uppercase tracking-[0.28em] text-muted">Definition</p>
              <p className="mt-3 text-sm leading-7 text-secondary">{page.definition}</p>
            </div>
          </div>
          <div className="relative min-h-[280px]">
            <Image
              src="/genome-platform-hero.png"
              alt="Genome engineering laboratory visualization"
              fill
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.3fr_0.9fr]">
        <div className="border border-white/8 bg-panel p-5 shadow-panel lg:p-6">
          <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Mechanism</p>
          <div className="mt-5 space-y-4">
            {page.mechanism.map((item, index) => (
              <div key={item.title} className="border border-white/8 bg-white/[0.03] p-4">
                <p className="text-[11px] uppercase tracking-[0.28em] text-muted">Step {index + 1}</p>
                <h2 className="mt-2 text-lg font-semibold text-foreground">{item.title}</h2>
                <p className="mt-3 text-sm leading-7 text-secondary">{item.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="border border-white/8 bg-panel p-5 shadow-panel">
            <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Did you know?</p>
            <p className="mt-3 text-sm leading-7 text-secondary">{page.didYouKnow}</p>
          </div>

          {page.callouts.map((callout) => (
            <InsightCard
              key={callout.title}
              tone={callout.tone}
              title={callout.title}
              description={callout.description}
            />
          ))}
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <div className="border border-white/8 bg-panel p-5 shadow-panel lg:p-6">
          <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Critical parameters</p>
          <div className="mt-5 grid gap-3">
            {page.parameters.map((parameter) => (
              <div key={parameter.label} className="border border-white/8 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between gap-4">
                  <p className="text-sm font-medium text-foreground">{parameter.label}</p>
                  <p className="sequence-font text-sm text-foreground">{parameter.value}</p>
                </div>
                <p className="mt-2 text-sm leading-6 text-secondary">{parameter.note}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-white/8 bg-panel p-5 shadow-panel lg:p-6">
          <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Step-by-step flow</p>
          <div className="mt-5 space-y-3">
            {page.steps.map((step, index) => (
              <div key={step.title} className="border border-white/8 bg-white/[0.03] p-4">
                <p className="text-[11px] uppercase tracking-[0.24em] text-muted">Stage {index + 1}</p>
                <h3 className="mt-2 text-base font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-secondary">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <div className="border border-white/8 bg-panel p-5 shadow-panel lg:p-6">
          <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Practical implications</p>
          <div className="mt-5 space-y-3">
            {page.implications.map((implication) => (
              <p
                key={implication}
                className="border border-white/8 bg-white/[0.03] px-4 py-4 text-sm leading-7 text-secondary"
              >
                {implication}
              </p>
            ))}
          </div>
        </div>

        <div className="border border-white/8 bg-panel p-5 shadow-panel lg:p-6">
          <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Limitations</p>
          <div className="mt-5 space-y-3">
            {page.limitations.map((limitation) => (
              <p
                key={limitation}
                className="border border-white/8 bg-white/[0.03] px-4 py-4 text-sm leading-7 text-secondary"
              >
                {limitation}
              </p>
            ))}
          </div>
        </div>
      </section>

      <ReferencePanel references={page.references} />
    </div>
  );
}
