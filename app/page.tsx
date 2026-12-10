import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Map,
  MessageCircleQuestion,
  QrCode,
  ScanLine,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ProjectImage } from "@/components/projects/ProjectImage";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { formatNumber } from "@/lib/format";
import { getLandingData } from "@/lib/home";

/** Tree that the hero and "Scan a tree" tile open, so reviewers without a phone can see a scan result. */
const FEATURED_TREE_CODE = "EGX-TR-0001";

export default function HomePage() {
  return (
    <>
      <Hero />
      <div className="relative z-10 mx-auto -mt-10 w-full max-w-6xl px-4 sm:-mt-14 sm:px-6">
        <Suspense fallback={<NumbersSkeleton />}>
          <LandingNumbers />
        </Suspense>
      </div>
      <Features />
      <section aria-labelledby="featured-heading" className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <SectionHeading
          id="featured-heading"
          eyebrow="Featured initiatives"
          title="Projects people can follow today"
          action={
            <Link href="/projects" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-forest-600 hover:underline">
              View all projects <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          }
        />
        <Suspense fallback={<FeaturedSkeleton />}>
          <FeaturedProjects />
        </Suspense>
      </section>
      <ClosingCta />
    </>
  );
}

// ---------------------------------------------------------------------------

function Hero() {
  return (
    <section data-surface="dark" className="relative overflow-hidden bg-gradient-to-b from-forest-950 to-forest-800/95 text-white">
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 pt-12 pb-20 sm:px-6 sm:pt-16 sm:pb-24 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-sm font-medium text-mint-100 backdrop-blur-sm">
            <span aria-hidden="true" className="size-2 rounded-full bg-adey-400" />
            Ethiopia Green Opportunity Exchange
          </p>
          <h1 className="mt-5 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl lg:leading-[1.06]">
            Every action leaves a <span className="text-adey-400">greener future.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-mint-100 sm:text-lg">
            Discover environmental initiatives across Ethiopia, see how each one is progressing, and follow individual
            tagged trees from planting to today: climate action that is visible, accessible and traceable.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/projects" variant="accent">
              Explore projects <ArrowRight aria-hidden="true" className="size-4" />
            </ButtonLink>
            <ButtonLink href={`/trees/${FEATURED_TREE_CODE}`} variant="inverse">
              <ScanLine aria-hidden="true" className="size-4" /> Follow a tagged tree
            </ButtonLink>
          </div>
        </div>
        <HeroVisual />
      </div>
    </section>
  );
}

/** A landscape "window" showing at a glance what E-GOX traces. */
function HeroVisual() {
  return (
    <div className="relative hidden lg:block">
      <div aria-hidden="true" className="pointer-events-none absolute -inset-4 rounded-[2.5rem] bg-leaf-500/15 blur-2xl" />
      <div className="relative overflow-hidden rounded-3xl border border-white/15 shadow-2xl shadow-black/30">
        <ProjectImage
          slug="egox-hero-landscape"
          category="reforestation"
          className="aspect-[4/3] w-full"
          sizes="(min-width: 1024px) 42vw, 1px"
          priority
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------

async function LandingNumbers() {
  const data = await getLandingData();
  const items = [
    { value: data.projectCount, label: data.projectCount === 1 ? "Project" : "Projects" },
    { value: data.regionCount, label: data.regionCount === 1 ? "Region" : "Regions" },
    { value: data.treesPlantedReported, label: "Trees planted (reported)" },
    { value: data.taggedTreeCount, label: "Trees with a QR tag" },
  ];
  return (
    <NumbersCard>
      <dl className="grid grid-cols-2 divide-stone-200 lg:grid-cols-4 lg:divide-x">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col-reverse gap-1 p-5 sm:p-6">
            <dt className="text-sm text-stone-600">{item.label}</dt>
            <dd className="font-display text-3xl font-extrabold text-forest-800 tabular-nums sm:text-4xl">
              {formatNumber(item.value)}
            </dd>
          </div>
        ))}
      </dl>
    </NumbersCard>
  );
}

function NumbersCard({ children }: { children: ReactNode }) {
  return (
    <section aria-label="E-GOX in numbers">
      <div className="rounded-3xl border border-stone-200 bg-white shadow-[0_20px_50px_-24px_rgba(23,77,54,0.35)]">
        {children}
      </div>
    </section>
  );
}

function NumbersSkeleton() {
  return (
    <NumbersCard>
      <p role="status" className="sr-only">
        Loading numbers…
      </p>
      <div aria-hidden="true" className="grid animate-pulse grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="p-5 sm:p-6">
            <div className="h-9 w-20 rounded bg-mint-100 sm:h-10" />
            <div className="mt-2 h-4 w-28 rounded bg-mint-50" />
          </div>
        ))}
      </div>
    </NumbersCard>
  );
}

// ---------------------------------------------------------------------------

type Feature = { n: string; href: string; icon: LucideIcon; title: string; text: string };

const FEATURES: Record<"projects" | "map" | "trees" | "assistant", Feature> = {
  projects: {
    n: "01",
    href: "/projects",
    icon: Compass,
    title: "Explore projects",
    text: "Reforestation, agroforestry, water, clean energy and waste initiatives. Filter by category, status and region, then open one to see its progress and full history.",
  },
  map: {
    n: "02",
    href: "/map",
    icon: Map,
    title: "Climate map",
    text: "Every initiative on a map of Ethiopia, coloured by category. Pick a marker to see what it is.",
  },
  trees: {
    n: "03",
    href: `/trees/${FEATURED_TREE_CODE}`,
    icon: QrCode,
    title: "Scan a tree",
    text: "Each tagged tree has its own QR code and profile page.",
  },
  assistant: {
    n: "04",
    href: "#assistant",
    icon: MessageCircleQuestion,
    title: "Ask the assistant",
    text: "Answers with sources, and honest when it doesn't know.",
  },
};

/** Bento grid of the four public parts of E-GOX, so every feature is one click from the landing page. */
function Features() {
  const { projects, map, trees, assistant } = FEATURES;
  return (
    <section aria-labelledby="features-heading" className="mx-auto w-full max-w-6xl px-4 pt-16 sm:px-6 sm:pt-24">
      <SectionHeading id="features-heading" eyebrow="One platform" title="Four ways to see climate action" />
      <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <li className="md:col-span-2 lg:row-span-2">
          <FeatureTile feature={projects} tone="sage" large>
            <div aria-hidden="true" className="mt-6 grid grid-cols-3 gap-2">
              {(["reforestation", "water", "agroforestry"] as const).map((c) => (
                <ProjectImage key={c} slug={`feature-${c}`} category={c} className="aspect-square w-full rounded-xl" sizes="(min-width: 1024px) 12vw, 30vw" />
              ))}
            </div>
          </FeatureTile>
        </li>
        <li className="md:col-span-2">
          <FeatureTile feature={map} tone="dark">
            <MapDots />
          </FeatureTile>
        </li>
        <li>
          <FeatureTile feature={trees} tone="gold" />
        </li>
        <li>
          <FeatureTile feature={assistant} tone="white" />
        </li>
      </ul>
    </section>
  );
}

const TONE = {
  sage: { tile: "bg-mint-100/80 border-mint-100", icon: "bg-white text-forest-800 shadow-xs", text: "text-stone-600", title: "text-ink-900" },
  dark: { tile: "bg-forest-950 border-forest-800 text-white", icon: "bg-white/10 text-adey-400", text: "text-mint-100", title: "text-white" },
  gold: { tile: "bg-adey-400/20 border-adey-400/30", icon: "bg-white text-soil-800 shadow-xs", text: "text-stone-600", title: "text-ink-900" },
  white: { tile: "bg-white border-stone-200", icon: "bg-mint-100 text-forest-800", text: "text-stone-600", title: "text-ink-900" },
  soft: { tile: "bg-mint-50 border-stone-200", icon: "bg-white text-forest-800 shadow-xs", text: "text-stone-600", title: "text-ink-900" },
};

function FeatureTile({
  feature,
  tone,
  large = false,
  horizontal = false,
  children,
}: {
  feature: Feature;
  tone: keyof typeof TONE;
  large?: boolean;
  horizontal?: boolean;
  children?: ReactNode;
}) {
  const t = TONE[tone];
  return (
    <Link
      href={feature.href}
      data-surface={tone === "dark" ? "dark" : undefined}
      className={`group relative flex h-full overflow-hidden rounded-3xl border p-6 transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_-12px_rgba(23,77,54,0.3)] sm:p-7 ${t.tile} ${
        horizontal ? "flex-col gap-4 sm:flex-row sm:items-center" : "flex-col"
      }`}
    >
      <div className={`flex items-center justify-between ${horizontal ? "sm:contents" : ""}`}>
        <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${t.icon}`}>
          <feature.icon aria-hidden="true" className="size-6" />
        </span>
        <span aria-hidden="true" className={`font-display text-sm font-bold tabular-nums ${t.text} ${horizontal ? "sm:order-last" : ""}`}>
          {feature.n}
        </span>
      </div>
      <div className={horizontal ? "flex-1" : "mt-5"}>
        <h3 className={`flex items-center gap-1.5 font-extrabold group-hover:underline ${t.title} ${large ? "text-2xl sm:text-3xl" : "text-xl"}`}>
          {feature.title}
          <ArrowUpRight aria-hidden="true" className="size-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </h3>
        <p className={`mt-2 ${t.text} ${large ? "text-lg" : ""}`}>{feature.text}</p>
      </div>
      {children}
    </Link>
  );
}

/** Abstract map texture for the map tile: a dotted field with a few category-coloured pins. */
function MapDots() {
  const pins = [
    { x: 62, y: 30, c: "#3d8056" },
    { x: 78, y: 58, c: "#d9a441" },
    { x: 52, y: 70, c: "#2471a3" },
    { x: 88, y: 38, c: "#a8572f" },
  ];
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className="pointer-events-none absolute -right-6 -bottom-6 size-48 opacity-90 sm:size-56">
      {Array.from({ length: 10 }, (_, row) =>
        Array.from({ length: 10 }, (_, col) => (
          <circle key={`${row}-${col}`} cx={col * 10 + 5} cy={row * 10 + 5} r="1" fill="#e9f1e7" opacity="0.25" />
        )),
      )}
      {pins.map((p) => (
        <g key={`${p.x}-${p.y}`}>
          <circle cx={p.x} cy={p.y} r="7" fill={p.c} opacity="0.25" />
          <circle cx={p.x} cy={p.y} r="3.5" fill={p.c} stroke="#ffffff" strokeWidth="1.2" />
        </g>
      ))}
    </svg>
  );
}

// ---------------------------------------------------------------------------

async function FeaturedProjects() {
  const { featured } = await getLandingData();
  if (featured.length === 0) {
    return <p className="mt-8 text-stone-600">No projects yet.</p>;
  }
  const [first, ...rest] = featured;
  return (
    <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <li className="md:col-span-2 lg:row-span-2">
        <ProjectCard project={first} variant="feature" />
      </li>
      {rest.map((project) => (
        <li key={project.slug}>
          <ProjectCard project={project} variant="compact" />
        </li>
      ))}
    </ul>
  );
}

function FeaturedSkeleton() {
  return (
    <div aria-hidden="true" className="mt-10 grid animate-pulse gap-4 md:grid-cols-2 lg:grid-cols-3">
      <div className="h-96 rounded-3xl bg-white md:col-span-2 lg:row-span-2 lg:h-auto" />
      <div className="h-72 rounded-3xl bg-white" />
      <div className="h-72 rounded-3xl bg-white" />
    </div>
  );
}

// ---------------------------------------------------------------------------

function ClosingCta() {
  return (
    <section aria-labelledby="cta-heading" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div
        data-surface="dark"
        className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-forest-950 to-forest-800 px-6 py-12 text-white shadow-xl sm:px-12 sm:py-16"
      >
        <div className="relative max-w-2xl">
          <h2 id="cta-heading" className="text-3xl font-extrabold text-white sm:text-4xl">
            A greener future, made visible.
          </h2>
          <p className="mt-4 text-lg text-mint-100">
            Open the map to see where initiatives are happening, or follow one tagged tree from planting to today.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/map" variant="accent">
              <Map aria-hidden="true" className="size-4" /> Open the map
            </ButtonLink>
            <ButtonLink href="/trees#find-tree" variant="inverse">
              Find a tree by its code
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------

function SectionHeading({ id, eyebrow, title, action }: { id: string; eyebrow: string; title: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-sm font-semibold tracking-wide text-leaf-500 uppercase">{eyebrow}</p>
        <h2 id={id} className="mt-2 text-3xl font-extrabold sm:text-4xl">
          {title}
        </h2>
      </div>
      {action}
    </div>
  );
}
