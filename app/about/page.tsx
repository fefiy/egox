import { ArrowRight, Eye, Hand, Info, Route, type LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/ButtonLink";

export const metadata: Metadata = {
  title: "About",
  description: "What E-GOX is, what you can do with it, and what the demo data means.",
};

const PRINCIPLES: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Eye,
    title: "Visible",
    text: "Every initiative sits on a map of Ethiopia, with its category, status and progress in one place.",
  },
  {
    icon: Hand,
    title: "Accessible",
    text: "Plain language, large tap targets, keyboard and screen-reader support, and pages that work on a basic phone.",
  },
  {
    icon: Route,
    title: "Traceable",
    text: "Each tagged tree has its own QR code and page, and every project keeps a history of its status changes and checks.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="text-sm font-semibold tracking-wide text-forest-600 uppercase">About E-GOX</p>
      <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Ethiopia Green Opportunity Exchange</h1>
      <p className="mt-4 text-lg text-stone-600">
        E-GOX is a prototype for making environmental action in Ethiopia visible, accessible and traceable. You can
        discover initiatives, explore projects, follow individual QR-tagged trees, ask a climate assistant, and see
        how records are managed.
      </p>

      <h2 className="mt-12 text-2xl font-extrabold">What it stands for</h2>
      <ul className="mt-6 space-y-5">
        {PRINCIPLES.map((item) => (
          <li key={item.title} className="flex gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-mint-100 text-forest-600">
              <item.icon aria-hidden="true" className="size-5" />
            </span>
            <span>
              <span className="block text-lg font-bold text-forest-800">{item.title}</span>
              <span className="mt-1 block text-stone-600">{item.text}</span>
            </span>
          </li>
        ))}
      </ul>

      <h2 className="mt-12 text-2xl font-extrabold">About the data</h2>
      <div className="mt-4 flex gap-3 rounded-2xl bg-amber-100 p-5">
        <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-soil-800" />
        <p>
          <strong className="font-semibold">This is a demo prototype.</strong> All projects, trees, people and records
          are fictional and illustrative: not official, not verified, and not endorsed by any institution. Tree counts
          marked &ldquo;reported&rdquo; come from the (fictional) organizers and are not independently checked.
        </p>
      </div>

      <h2 className="mt-12 text-2xl font-extrabold">How the climate assistant answers</h2>
      <p className="mt-4 text-stone-600">
        The assistant doesn&apos;t generate text. It finds the section of a small set of documents that best matches
        your question, shows it with its source, and says so when nothing matches well enough.
      </p>

      <div className="mt-12 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/projects">
          Explore projects <ArrowRight aria-hidden="true" className="size-4" />
        </ButtonLink>
        <ButtonLink href="/map" variant="secondary">
          Open the map
        </ButtonLink>
      </div>
    </div>
  );
}
