"use client";

import { useRouter } from "next/navigation";
import { useId } from "react";
import { FormSelect } from "@/components/ui/FormSelect";

export function TreeProjectFilter({
  projects,
  selected,
  health,
  terms = [],
}: {
  projects: string[];
  selected: string | null;
  health: string | null;
  /** Search terms to keep in the URL. */
  terms?: string[];
}) {
  const router = useRouter();
  const id = useId();

  function onChange(nextProject: string) {
    const params = new URLSearchParams();
    for (const term of terms) params.append("q", term);
    if (health) params.set("health", health);
    if (nextProject) params.set("project", nextProject);
    const query = params.toString();
    router.push(query ? `/trees?${query}` : "/trees", { scroll: false });
  }

  return (
    <div className="w-full sm:w-64">
      <label htmlFor={`${id}-project`} className="sr-only">
        Filter by project
      </label>
      <FormSelect
        id={`${id}-project`}
        value={selected ?? ""}
        isClearable
        placeholder="All projects"
        className="mt-0"
        options={projects.map((name) => ({ value: name, label: name }))}
        onChange={onChange}
      />
    </div>
  );
}
