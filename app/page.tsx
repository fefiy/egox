import { ArrowRight, Compass, LayoutDashboard, Map, MessageCircleQuestion, QrCode, Sprout, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { formatNumber } from "@/lib/format";
import { getLandingData } from "@/lib/home";

/** Tree that the "See a tagged tree" tile opens, so reviewers without a phone can see a scan result. */
const FEATURED_TREE_CODE = "EGX-TR-0001";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Suspense fallback={<NumbersSkeleton />}>
        <LandingNumbers />
      </Suspense>
      <HowItWorks />
      <section aria-labelledby="featured-heading" className="bg-mint-50">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="featured-heading" className="text-2xl font-extrabold sm:text-3xl">
                Featured initiatives
              </h2>
              <p className="mt-2 text-stone-600">A few of the projects people can follow today.</p>
            </div>
            <Link href="/projects" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-forest-600 hover:underline">
              View all projects <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <Suspense fallback={<FeaturedSkeleton />}>
            <FeaturedProjects />
          </Suspense>
        </div>
      </section>
      <TryIt />
    </>
  );
}

// ---------------------------------------------------------------------------

function Hero() {
  return (
    <section className="relative overflow-hidden bg-forest-950 text-white">
      <GrowthRings />
      <div className="relative mx-auto max-w-6xl px-4 pt-16 pb-14 sm:px-6 sm:pt-24 sm:pb-20">
        <p className="text-sm font-semibold tracking-wide text-adey-400 uppercase">Ethiopia Green Opportunity Exchange</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold text-white sm:text-5xl">
          Make environmental action visible, accessible and traceable.
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-mint-100">
          Discover green initiatives across Ethiopia, see how each project is progressing, and follow individual
          tagged trees from planting to today.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/projects" variant="accent">
            Explore projects <ArrowRight aria-hidden="true" className="size-4" />
          </ButtonLink>
          <ButtonLink href="/map" variant="inverse">
            <Map aria-hidden="true" className="size-4" /> Open the map
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

/** Decorative tree growth rings, echoing the logo. */
function GrowthRings() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute -top-24 -right-32 size-[28rem] text-mint-100 opacity-15 sm:-right-24"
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
    { value: data.projectCount, label: data.projectCount === 1 ? "project" : "projects" },
    { value: data.regionCount, label: data.regionCount === 1 ? "region" : "regions" },
    { value: data.treesPlantedReported, label: "trees planted (reported)" },
    { value: data.taggedTreeCount, label: "trees with a QR tag" },
  ];
  return (
    <NumbersBand>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col-reverse">
            <dt className="text-sm text-mint-100">{item.label}</dt>
            <dd className="font-display text-3xl font-extrabold text-adey-400 sm:text-4xl">{formatNumber(item.value)}</dd>
          </div>
        ))}
      </dl>
    </NumbersBand>
  );
}

function NumbersBand({ children }: { children: ReactNode }) {
  return (
    <section aria-label="E-GOX in numbers" className="border-t border-white/10 bg-forest-950 text-white">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {children}
        <p className="mt-6 text-xs text-mint-100/80">Demo data: illustrative numbers from fictional records.</p>
      </div>
    </section>
  );
}

function NumbersSkeleton() {
  return (
    <NumbersBand>
      <p role="status" className="sr-only">
        Loading numbers…
      </p>
      <div aria-hidden="true" className="grid animate-pulse grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i}>
            <div className="h-9 w-20 rounded bg-white/15 sm:h-10" />
            <div className="mt-2 h-4 w-28 rounded bg-white/10" />
          </div>
        ))}
      </div>
    </NumbersBand>
  );
}

// ---------------------------------------------------------------------------

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Compass,
    title: "Discover initiatives",
    text: "Find reforestation, water, clean energy and waste projects on a map of Ethiopia.",
  },
  {
    icon: Sprout,
    title: "Follow their progress",
    text: "See each project's status, how many trees are planted, and every change in its history.",
  },
  {
    icon: QrCode,
    title: "Scan a tree",
    text: "Each tagged tree has a QR code. Scan it to see its species, who planted it and how it's growing.",
  },
];

function HowItWorks() {
  return (
    <section aria-labelledby="how-heading" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <h2 id="how-heading" className="text-2xl font-extrabold sm:text-3xl">
        How it works
      </h2>
      <ol className="mt-8 grid gap-6 md:grid-cols-3">
        {STEPS.map((step, i) => (
          <li key={step.title} className="flex gap-4 md:flex-col">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-mint-100 text-forest-600">
              <step.icon aria-hidden="true" className="size-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold">
                <span className="text-stone-600">{i + 1}. </span>
                {step.title}
              </h3>
              <p className="mt-1 text-stone-600">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

// ---------------------------------------------------------------------------

async function FeaturedProjects() {
  const { featured } = await getLandingData();
  if (featured.length === 0) {
    return <p className="mt-8 text-stone-600">No projects yet.</p>;
  }
  return (
    <ul className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {featured.map((project) => (
        <li key={project.slug}>
          <ProjectCard project={project} />
        </li>
      ))}
    </ul>
  );
}

function FeaturedSkeleton() {
  return (
    <div aria-hidden="true" className="mt-8 grid animate-pulse gap-5 md:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-96 rounded-2xl bg-white" />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------

const TRY_IT: { href: string; icon: LucideIcon; title: string; text: string }[] = [
  {
    href: "/map",
    icon: Map,
    title: "Explore the map",
    text: "Every project on an interactive map, filterable by category.",
  },
  {
    href: `/trees/${FEATURED_TREE_CODE}`,
    icon: QrCode,
    title: "See a tagged tree",
    text: "Open exactly what a phone shows after scanning a tree's QR tag.",
  },
  {
    href: "#assistant",
    icon: MessageCircleQuestion,
    title: "Ask the climate assistant",
    text: "Answers from a small knowledge base, with sources, and honest about what it doesn't know.",
  },
  {
    href: "/dashboard",
    icon: LayoutDashboard,
    title: "Manage records (demo)",
    text: "Add a monitoring check or change a project's status; one-click demo access.",
  },
];

function TryIt() {
  return (
    <section aria-labelledby="try-heading" className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
      <h2 id="try-heading" className="text-2xl font-extrabold sm:text-3xl">
        Try it
      </h2>
      <p className="mt-2 text-stone-600">Every part of the prototype, one click away.</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {TRY_IT.map((tile) => (
          <li key={tile.href}>
            <Link
              href={tile.href}
              className="group flex h-full items-start gap-4 rounded-2xl border border-stone-200 p-5 transition-shadow hover:border-forest-600 hover:shadow-md"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-mint-100 text-forest-600">
                <tile.icon aria-hidden="true" className="size-5" />
              </span>
              <span>
                <span className="flex items-center gap-1.5 text-lg font-bold group-hover:underline">
                  {tile.title} <ArrowRight aria-hidden="true" className="size-4 text-forest-600" />
                </span>
                <span className="mt-1 block text-stone-600">{tile.text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
