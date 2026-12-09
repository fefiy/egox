import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  LayoutDashboard,
  Map,
  MessageCircleQuestion,
  QrCode,
  ScanLine,
  Sprout,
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
      <div className="relative z-10 mx-auto -mt-12 w-full max-w-6xl px-4 sm:-mt-16 sm:px-6">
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
      <Journey />
      <ClosingCta />
    </>
  );
}

// ---------------------------------------------------------------------------

function Hero() {
  return (
    <section data-surface="dark" className="relative overflow-hidden bg-forest-950 text-white">
      <GrowthRings />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pt-14 pb-28 sm:px-6 sm:pt-20 sm:pb-32 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-sm font-medium text-mint-100">
            <span aria-hidden="true" className="size-2 rounded-full bg-adey-400" />
            Ethiopia Green Opportunity Exchange
          </p>
          <h1 className="mt-5 text-4xl font-extrabold text-white sm:text-6xl sm:leading-[1.05]">
            Every action leaves a <span className="text-adey-400">greener future.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-mint-100">
            Discover environmental initiatives across Ethiopia, see how each one is progressing, and follow individual
            tagged trees from planting to today: climate action that is visible, accessible and traceable.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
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

/** A landscape "window" with a tree tag pinned to it: shows at a glance what E-GOX traces. */
function HeroVisual() {
  return (
    <div className="relative hidden lg:block">
      <div className="overflow-hidden rounded-[2rem] border border-white/10 shadow-2xl shadow-black/30">
        <ProjectImage slug="egox-hero-landscape" category="reforestation" className="aspect-[4/3] w-full" sizes="(min-width: 1024px) 40vw, 1px" priority />
      </div>
      <Link
        href={`/trees/${FEATURED_TREE_CODE}`}
        className="group absolute -bottom-8 -left-8 flex items-center gap-4 rounded-2xl bg-white p-4 pr-6 text-ink-900 shadow-xl"
      >
        <span className="flex size-14 items-center justify-center rounded-xl bg-mint-100 text-forest-800">
          <QrCode aria-hidden="true" className="size-8" strokeWidth={1.5} />
        </span>
        <span>
          <span className="block text-xs font-semibold tracking-wide text-stone-600 uppercase">Tagged tree</span>
          <span className="block font-display text-lg font-extrabold tabular-nums">{FEATURED_TREE_CODE}</span>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-forest-600 group-hover:underline">
            See its story <ArrowUpRight aria-hidden="true" className="size-4" />
          </span>
        </span>
      </Link>
      <div className="absolute -top-5 -right-5 rounded-2xl bg-adey-400 px-4 py-3 text-ink-900 shadow-lg">
        <span className="block text-xs font-semibold tracking-wide uppercase">Demo data</span>
        <span className="block text-sm">Illustrative, not verified</span>
      </div>
    </div>
  );
}

/** Decorative tree growth rings, echoing the logo. */
function GrowthRings() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute -top-40 -left-40 size-[36rem] text-mint-100 opacity-10"
      viewBox="0 0 400 400"
    >
      {[60, 100, 140, 180].map((r) => (
        <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="currentColor" strokeWidth="1.5" />
      ))}
    </svg>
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
      <p className="mt-3 px-1 text-xs text-stone-600">Illustrative demo data: numbers from fictional records, not officially verified.</p>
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

const FEATURES: Record<"projects" | "map" | "trees" | "assistant" | "dashboard", Feature> = {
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
  dashboard: {
    n: "05",
    href: "/dashboard",
    icon: LayoutDashboard,
    title: "Manage records (demo)",
    text: "Add a monitoring check or change a project's status, and see it on the public pages straight away. One-click demo access.",
  },
};

/** Bento grid of the five parts of E-GOX, so every feature is one click from the landing page. */
function Features() {
  const { projects, map, trees, assistant, dashboard } = FEATURES;
  return (
    <section aria-labelledby="features-heading" className="mx-auto w-full max-w-6xl px-4 pt-16 sm:px-6 sm:pt-24">
      <SectionHeading id="features-heading" eyebrow="One platform" title="Five ways to see climate action" />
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
        <li className="md:col-span-2 lg:col-span-4">
          <FeatureTile feature={dashboard} tone="white" horizontal />
        </li>
      </ul>
    </section>
  );
}

const TONE = {
  sage: { tile: "bg-mint-100 border-transparent", icon: "bg-white text-forest-800", text: "text-stone-600", title: "text-ink-900" },
  dark: { tile: "bg-forest-800 border-transparent text-white", icon: "bg-white/10 text-adey-400", text: "text-mint-100", title: "text-white" },
  gold: { tile: "bg-amber-100 border-transparent", icon: "bg-white text-soil-800", text: "text-stone-600", title: "text-ink-900" },
  white: { tile: "bg-white border-stone-200", icon: "bg-mint-100 text-forest-800", text: "text-stone-600", title: "text-ink-900" },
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

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Compass,
    title: "Discover an initiative",
    text: "Find reforestation, water, clean energy and waste projects on the map or in the project list.",
  },
  {
    icon: Sprout,
    title: "Follow its progress",
    text: "See its status, how many trees are planted, and every documented change in its history.",
  },
  {
    icon: QrCode,
    title: "Scan a tree",
    text: "Each tagged tree has a QR code. Scan it to see its species, who planted it and how it's growing.",
  },
];

/** How one visitor moves through E-GOX: the features as one journey rather than separate pages. */
function Journey() {
  return (
    <section aria-labelledby="journey-heading" className="border-y border-stone-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <SectionHeading id="journey-heading" eyebrow="How it works" title="From a project to a single tree" />
        <div className="relative mt-12">
          <div aria-hidden="true" className="absolute top-6 right-[16%] left-[16%] hidden h-px bg-stone-200 md:block" />
          <ol className="relative grid gap-10 md:grid-cols-3 md:gap-6">
          {STEPS.map((step, i) => (
            <li key={step.title} className="relative flex gap-4 md:flex-col md:items-center md:text-center">
              <div className="relative flex size-12 shrink-0 items-center justify-center rounded-full border border-stone-200 bg-cream-50 text-forest-800">
                <step.icon aria-hidden="true" className="size-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-leaf-500 tabular-nums">Step {i + 1}</p>
                <h3 className="mt-1 text-lg font-bold">{step.title}</h3>
                <p className="mt-1 text-stone-600">{step.text}</p>
              </div>
            </li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function ClosingCta() {
  return (
    <section aria-labelledby="cta-heading" className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <div
        data-surface="dark"
        className="relative overflow-hidden rounded-[2rem] bg-forest-800 px-6 py-12 text-white sm:px-12 sm:py-16"
      >
        <svg aria-hidden="true" className="pointer-events-none absolute -right-24 -bottom-32 size-96 text-mint-100 opacity-10" viewBox="0 0 400 400">
          {[60, 100, 140, 180].map((r) => (
            <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="currentColor" strokeWidth="1.5" />
          ))}
        </svg>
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
            <ButtonLink href="/trees" variant="inverse">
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
