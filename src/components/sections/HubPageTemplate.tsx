"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BrainCircuit,
  Database,
  Layers3,
  Network,
  Rocket,
} from "lucide-react";

import {
  HubDirectoryItem,
  HubFeature,
  HubLink,
  HubPageData,
  HubPageKey,
} from "@/lib/social-hub/types";

function getPageIcon(slug: HubPageKey) {
  switch (slug) {
    case "ecosystems":
      return <Layers3 size={18} />;
    case "projects":
      return <Rocket size={18} />;
    case "ai-core":
      return <BrainCircuit size={18} />;
    case "platform-hub":
      return <Database size={18} />;
    default:
      return <Network size={18} />;
  }
}

function SmartLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  if (href.startsWith("http")) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className={className}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

function HeroLink({ link }: { link: HubLink }) {
  const className =
    link.variant === "primary"
      ? "inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-xs font-mono font-bold uppercase tracking-[0.2em] text-background transition-transform duration-300 hover:-translate-y-1"
      : "inline-flex items-center gap-2 rounded-full border border-foreground/15 bg-background/70 px-6 py-3 text-xs font-mono font-bold uppercase tracking-[0.2em] text-foreground/80 transition-colors duration-300 hover:border-accent hover:text-accent";

  return (
    <SmartLink href={link.href} className={className}>
      {link.label}
      <ArrowRight size={14} />
    </SmartLink>
  );
}

function FeatureCard({ feature, index }: { feature: HubFeature; index: number }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ delay: index * 0.06 }}
      className="group relative flex h-full flex-col rounded-[2rem] border border-foreground/10 bg-background/80 p-6 shadow-[0_18px_45px_rgba(2,6,23,0.08)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-accent/30"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-mono font-bold uppercase tracking-[0.24em] text-accent">
            {feature.tag}
          </p>
          <h3 className="mt-3 text-2xl font-black tracking-tight text-foreground">
            {feature.title}
          </h3>
        </div>
        <div className="rounded-2xl border border-foreground/10 bg-foreground/5 p-3 text-foreground/60">
          <Network size={16} />
        </div>
      </div>
      <p className="mt-4 text-sm leading-7 text-foreground/70">
        {feature.summary}
      </p>
      <div className="mt-6 space-y-2 border-t border-foreground/10 pt-5">
        {feature.bullets.map((bullet) => (
          <div
            key={bullet}
            className="flex items-start gap-3 text-sm text-foreground/65"
          >
            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-accent" />
            <span>{bullet}</span>
          </div>
        ))}
      </div>
      {feature.href ? (
        <SmartLink
          href={feature.href}
          className="mt-6 inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.2em] text-accent transition-colors hover:text-accent-secondary"
        >
          Open route
          <ArrowRight size={13} />
        </SmartLink>
      ) : null}
    </motion.article>
  );
}

export default function HubPageTemplate({
  page,
  directory,
}: {
  page: HubPageData;
  directory: HubDirectoryItem[];
}) {
  const relatedPages = directory.filter((item) => item.slug !== page.slug);

  return (
    <div className="relative overflow-hidden px-6 pb-24 pt-32 md:px-12 lg:px-20">
      <div className="mx-auto max-w-7xl">
        <section className="relative overflow-hidden rounded-[2.75rem] border border-foreground/10 bg-background/75 px-8 py-12 shadow-[0_30px_120px_rgba(2,6,23,0.12)] backdrop-blur-2xl md:px-12 md:py-16">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent" />
          <div className="grid gap-10 lg:grid-cols-[1.3fr_0.7fr]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/10 px-4 py-2">
                {getPageIcon(page.slug)}
                <span className="text-[10px] font-mono font-bold uppercase tracking-[0.24em] text-accent">
                  {page.eyebrow}
                </span>
              </div>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-8 max-w-4xl text-5xl font-black leading-[0.92] tracking-tighter text-foreground md:text-7xl"
              >
                {page.title}
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 }}
                className="mt-6 max-w-2xl text-lg leading-8 text-foreground/72"
              >
                {page.description}
              </motion.p>
              <div className="mt-10 flex flex-wrap gap-4">
                {page.links.map((link) => (
                  <HeroLink key={link.label} link={link} />
                ))}
              </div>
            </div>

            <div className="rounded-[2rem] border border-foreground/10 bg-foreground/5 p-6">
              <p className="text-[10px] font-mono font-bold uppercase tracking-[0.24em] text-foreground/55">
                Route stats
              </p>
              <div className="mt-5 space-y-4">
                {page.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-foreground/10 bg-background/70 p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-mono uppercase tracking-[0.18em] text-foreground/45">
                          {stat.label}
                        </p>
                        <p className="mt-2 text-xl font-black text-foreground">
                          {stat.value}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-foreground/65">
                      {stat.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mt-10 grid gap-6 lg:grid-cols-[0.72fr_1.28fr]">
          <div className="rounded-[2rem] border border-foreground/10 bg-background/75 p-6 shadow-[0_18px_45px_rgba(2,6,23,0.08)] backdrop-blur-xl">
            <p className="text-[10px] font-mono font-bold uppercase tracking-[0.24em] text-foreground/55">
              Directory
            </p>
            <div className="mt-5 space-y-3">
              {relatedPages.map((item) => (
                <Link
                  key={item.slug}
                  href={item.href}
                  className="group block rounded-2xl border border-foreground/10 bg-foreground/5 p-4 transition-colors duration-300 hover:border-accent/30 hover:bg-background"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-accent">
                        {item.eyebrow}
                      </p>
                      <h2 className="mt-2 text-lg font-black tracking-tight text-foreground">
                        {item.title}
                      </h2>
                    </div>
                    <ArrowRight
                      size={16}
                      className="text-foreground/35 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-accent"
                    />
                  </div>
                  <p className="mt-3 text-sm leading-6 text-foreground/65">
                    {item.summary}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] border border-foreground/10 bg-background/75 p-6 shadow-[0_18px_45px_rgba(2,6,23,0.08)] backdrop-blur-xl md:p-8">
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="text-[10px] font-mono font-bold uppercase tracking-[0.24em] text-foreground/55">
                  Spotlight
                </p>
                <h2 className="mt-3 text-3xl font-black tracking-tight text-foreground">
                  {page.spotlight.title}
                </h2>
                <p className="mt-4 max-w-2xl text-base leading-7 text-foreground/68">
                  {page.spotlight.description}
                </p>
              </div>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {page.spotlight.items.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-foreground/10 bg-foreground/5 p-5"
                >
                  <p className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-foreground/45">
                    {item.label}
                  </p>
                  <p className="mt-3 text-2xl font-black tracking-tight text-foreground">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-20 space-y-16">
          {page.sections.map((section) => (
            <div key={section.id} id={section.id} className="scroll-mt-28">
              <div className="max-w-3xl">
                <p className="text-[10px] font-mono font-bold uppercase tracking-[0.24em] text-accent">
                  {section.eyebrow}
                </p>
                <h2 className="mt-4 text-4xl font-black tracking-tight text-foreground md:text-5xl">
                  {section.title}
                </h2>
                <p className="mt-5 text-lg leading-8 text-foreground/68">
                  {section.description}
                </p>
              </div>
              <div className="mt-10 grid gap-6 lg:grid-cols-3">
                {section.features.map((feature, index) => (
                  <FeatureCard
                    key={feature.id}
                    feature={feature}
                    index={index}
                  />
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="mt-20 rounded-[2rem] border border-foreground/10 bg-background/75 p-8 shadow-[0_18px_45px_rgba(2,6,23,0.08)] backdrop-blur-xl md:p-10">
          <div className="max-w-3xl">
            <p className="text-[10px] font-mono font-bold uppercase tracking-[0.24em] text-foreground/55">
              Route flow
            </p>
            <h2 className="mt-4 text-4xl font-black tracking-tight text-foreground">
              How this module moves from concept to public output
            </h2>
          </div>
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {page.timeline.map((item) => (
              <div
                key={item.phase}
                className="rounded-[1.75rem] border border-foreground/10 bg-foreground/5 p-6"
              >
                <p className="text-xs font-mono font-bold uppercase tracking-[0.22em] text-accent">
                  Phase {item.phase}
                </p>
                <h3 className="mt-3 text-2xl font-black tracking-tight text-foreground">
                  {item.title}
                </h3>
                <p className="mt-4 text-sm leading-7 text-foreground/68">
                  {item.summary}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
