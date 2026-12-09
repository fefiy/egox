import type { ReactNode } from "react";

type StatePanelProps = {
  icon: ReactNode;
  title: string;
  /** What happened, in plain words. */
  description: ReactNode;
  /** What the user can do next. */
  actions?: ReactNode;
  /** Use "alert" for errors so screen readers announce them. */
  role?: "alert" | "status";
};

/** Shared layout for empty, error and not-found states: explain what happened, offer a way forward. */
export function StatePanel({ icon, title, description, actions, role }: StatePanelProps) {
  return (
    <div role={role} className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-mint-100 text-forest-600">
        {icon}
      </div>
      <h1 className="mt-5 text-2xl font-bold sm:text-3xl">{title}</h1>
      <div className="mt-3 text-stone-600">{description}</div>
      {actions && <div className="mt-8 flex flex-col gap-3 sm:flex-row">{actions}</div>}
    </div>
  );
}
