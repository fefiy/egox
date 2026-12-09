import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";

/**
 * Phase 0 placeholder landing page. The full landing page (stats, featured initiatives,
 * "Try it" links) is built in Phase 2 — see PLAN.md.
 */
export default function HomePage() {
  return (
    <section className="relative overflow-hidden bg-forest-950 text-white">
      <GrowthRings />
      <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <p className="text-sm font-semibold tracking-wide text-adey-400 uppercase">
          Ethiopia Green Opportunity Exchange
        </p>
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold text-white sm:text-5xl">
          Make environmental action visible, accessible and traceable.
        </h1>
        <p className="mt-5 max-w-2xl text-lg text-mint-100">
          Discover initiatives across Ethiopia, explore their projects and follow individual tagged
          trees from planting to today.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/projects" variant="accent">
            Explore projects <ArrowRight aria-hidden="true" className="size-4" />
          </ButtonLink>
          <ButtonLink href="/map" variant="inverse">
            Open the map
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
      className="pointer-events-none absolute -top-24 -right-24 size-[28rem] text-mint-100 opacity-15"
      viewBox="0 0 400 400"
    >
      {[60, 100, 140, 180].map((r) => (
        <circle key={r} cx="200" cy="200" r={r} fill="none" stroke="currentColor" strokeWidth="1.5" />
      ))}
    </svg>
  );
}
