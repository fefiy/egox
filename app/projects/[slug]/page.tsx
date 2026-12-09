import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Info,
  Map,
  MapPin,
  UsersRound,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { CategoryBadge } from "@/components/projects/CategoryBadge";
import { ProjectImage } from "@/components/projects/ProjectImage";
import { ProjectStatusBadge } from "@/components/projects/ProjectStatusBadge";
import { TreeCard } from "@/components/trees/TreeCard";
import { PROJECT_STATUS_LABEL } from "@/lib/constants";
import { formatDate, formatMonthYear, formatNumber } from "@/lib/format";
import {
  getProjectDetail,
  type ActivityEvent,
  type ProjectDetail,
} from "@/lib/projects";
import type { ProjectStatus } from "@/lib/types";

export async function generateMetadata({
  params,
}: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectDetail(slug);
  if (!project) return { title: "Project not found" };
  return { title: project.name, description: project.summary ?? undefined };
}

export default function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <Suspense fallback={<ProjectSkeleton />}>
      <ProjectContent params={params} />
    </Suspense>
  );
}

async function ProjectContent({
  params,
}: {
  params: PageProps<"/projects/[slug]">["params"];
}) {
  const { slug } = await params;
  const project = await getProjectDetail(slug);
  if (!project) notFound();
  return <ProjectView project={project} />;
}

function ProjectView({ project }: { project: ProjectDetail }) {
  // Energy and waste projects don't plant trees: hide the tree blocks instead of showing zeros.
  const plantsTrees = project.trees_target !== null || project.trees.length > 0;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/projects"
        className="mb-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-forest-600 hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" /> All projects
      </Link>

      <div className="relative">
        <ProjectImage
          slug={project.slug}
          category={project.category}
          wide
          priority
          sizes="(min-width: 1152px) 1104px, 100vw"
          className="h-48 w-full overflow-hidden rounded-3xl sm:h-72"
        />
        <p className="absolute right-3 bottom-3 rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
          Illustrative image
        </p>
      </div>

      <header className="mt-6">
        <div className="flex flex-wrap gap-2">
          <CategoryBadge category={project.category} />
          <ProjectStatusBadge status={project.status} />
        </div>
        <h1 className="mt-3 text-3xl font-extrabold break-words sm:text-4xl">
          {project.name}
        </h1>
        {project.summary && (
          <p className="mt-3 max-w-3xl text-lg text-stone-600">
            {project.summary}
          </p>
        )}
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Meta icon={<MapPin className="size-4" />}>
            {project.location_name} · {project.region}
          </Meta>
          {project.start_date && (
            <Meta icon={<CalendarDays className="size-4" />}>
              {project.start_date > new Date().toISOString().slice(0, 10)
                ? "Starts"
                : "Started"}{" "}
              {formatMonthYear(project.start_date)}
            </Meta>
          )}
          {project.organizer && (
            <Meta icon={<UsersRound className="size-4" />}>
              Organizer: {project.organizer}
            </Meta>
          )}
        </ul>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-12">
          {plantsTrees && <Progress project={project} />}

          {project.description && (
            <section aria-labelledby="about-heading">
              <h2 id="about-heading" className="text-2xl font-bold">
                About
              </h2>
              <p className="mt-3 max-w-prose whitespace-pre-line">
                {project.description}
              </p>
            </section>
          )}

          {plantsTrees && (
            <section aria-labelledby="trees-heading">
              <h2 id="trees-heading" className="text-2xl font-bold">
                Tagged trees{" "}
                <span className="text-stone-600">({project.trees.length})</span>
              </h2>
              <p className="mt-1 text-stone-600">
                A sample of this project&apos;s trees carry a QR tag, so anyone
                can follow them individually.
              </p>
              {project.trees.length > 0 ? (
                <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                  {project.trees.map((tree) => (
                    <li key={tree.code}>
                      <TreeCard tree={tree} showProject={false} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 rounded-2xl border border-dashed border-stone-200 p-6 text-stone-600">
                  No trees have been tagged yet.
                </p>
              )}
            </section>
          )}

          <ActivityTimeline events={project.events} />
        </div>

        <aside
          aria-labelledby="location-heading"
          className="lg:sticky lg:top-6 lg:self-start"
        >
          <div className="rounded-2xl border border-stone-200 p-5">
            <h2 id="location-heading" className="text-lg font-bold">
              Location
            </h2>
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="text-stone-600">Place</dt>
                <dd className="font-semibold break-words">
                  {project.location_name}
                </dd>
              </div>
              <div>
                <dt className="text-stone-600">Region</dt>
                <dd className="font-semibold">{project.region}</dd>
              </div>
              <div>
                <dt className="text-stone-600">Coordinates</dt>
                <dd className="font-semibold">
                  {project.lat.toFixed(2)}, {project.lng.toFixed(2)}
                </dd>
              </div>
            </dl>
            <Link
              href={`/map?project=${project.slug}`}
              className="mt-4 inline-flex min-h-11 items-center gap-1.5 font-semibold text-forest-600 hover:underline"
            >
              <Map aria-hidden="true" className="size-4" /> View on the map
            </Link>
          </div>
        </aside>
      </div>

      <p className="mt-12 flex items-start gap-2 border-t border-stone-200 pt-6 text-sm text-stone-600">
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        Demo data: an illustrative project, organizer and figures, not official
        or verified.
      </p>
    </div>
  );
}

function Meta({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="flex items-start gap-1.5">
      <span aria-hidden="true" className="mt-0.5 text-forest-600">
        {icon}
      </span>
      <span className="break-words">{children}</span>
    </li>
  );
}

function Progress({ project }: { project: ProjectDetail }) {
  const planted = project.trees_planted_reported ?? 0;
  const target = project.trees_target;
  const percent = target
    ? Math.min(100, Math.round((planted / target) * 100))
    : null;
  return (
    <section
      aria-labelledby="progress-heading"
      className="rounded-2xl bg-mint-50 p-5 sm:p-6"
    >
      <h2 id="progress-heading" className="text-2xl font-bold">
        Progress
      </h2>
      <p className="mt-3 text-lg">
        <strong className="font-display text-3xl font-extrabold">
          {formatNumber(planted)}
        </strong>
        {target !== null && <> of {formatNumber(target)}</>} trees planted
        {percent !== null && (
          <span className="text-stone-600"> ({percent}%)</span>
        )}
      </p>
      {percent !== null && (
        <div
          aria-hidden="true"
          className="mt-3 h-3 overflow-hidden rounded-full bg-mint-100"
        >
          <div
            className="h-full rounded-full bg-leaf-500"
            style={{ width: `${percent}%` }}
          />
        </div>
      )}
      <p className="mt-3 text-sm text-stone-600">
        Reported by the organizer. {project.trees.length} of these{" "}
        {project.trees.length === 1 ? "tree is" : "trees are"} individually
        tagged and monitored.
      </p>
    </section>
  );
}

const statusLabel = (value: string) =>
  PROJECT_STATUS_LABEL[value as ProjectStatus] ?? value;

function ActivityTimeline({ events }: { events: ActivityEvent[] }) {
  return (
    <section aria-labelledby="activity-heading">
      <h2 id="activity-heading" className="text-2xl font-bold">
        Activity
      </h2>
      <p className="mt-1 text-stone-600">
        Every status change, so progress can be traced.
      </p>
      {events.length === 0 ? (
        <p className="mt-4 text-stone-600">No activity recorded yet.</p>
      ) : (
        <ol className="mt-4 space-y-5 border-l-2 border-mint-100 pl-5">
          {events.map((e) => (
            <li key={e.id} className="relative">
              <span
                aria-hidden="true"
                className="absolute top-1.5 -left-[27px] size-3 rounded-full bg-forest-600 ring-4 ring-white"
              />
              <p className="text-sm font-semibold text-stone-600">
                <time dateTime={e.created_at}>
                  {formatDate(e.created_at.slice(0, 10))}
                </time>
              </p>
              <p className="flex flex-wrap items-center gap-1.5 font-semibold">
                {e.from_status === null ? (
                  <>Project created as {statusLabel(e.to_status)}</>
                ) : (
                  <>
                    {statusLabel(e.from_status)}{" "}
                    <ArrowRight aria-label="to" className="size-4" />{" "}
                    {statusLabel(e.to_status)}
                  </>
                )}
              </p>
              {e.note && (
                <p className="text-stone-600">&ldquo;{e.note}&rdquo;</p>
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

function ProjectSkeleton() {
  return (
    <div
      className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12"
      aria-busy="true"
    >
      <p role="status" className="sr-only">
        Loading project…
      </p>
      <div aria-hidden="true" className="animate-pulse">
        <div className="h-11 w-32 rounded bg-stone-200" />
        <div className="mt-4 h-28 rounded-2xl bg-mint-50 sm:h-36" />
        <div className="mt-6 h-8 w-48 rounded bg-stone-200" />
        <div className="mt-3 h-10 w-3/4 rounded bg-stone-200" />
        <div className="mt-10 h-40 rounded-2xl bg-mint-50" />
      </div>
    </div>
  );
}
