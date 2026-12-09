import { LockOpen } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { DemoAccessForm } from "@/components/dashboard/DemoAccessForm";
import { DEMO_PASSCODE, safeDashboardPath } from "@/lib/demo-access";

export const metadata: Metadata = {
  title: "Demo dashboard access",
  robots: { index: false },
};

export default function DemoLoginPage({ searchParams }: PageProps<"/dashboard/login">) {
  return (
    <div className="mx-auto w-full max-w-md px-4 py-12 sm:py-16">
      <div className="rounded-2xl border border-stone-200 p-6 sm:p-8">
        <div className="flex size-12 items-center justify-center rounded-xl bg-mint-100 text-forest-600">
          <LockOpen aria-hidden="true" className="size-6" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold">Demo dashboard</h1>
        <p className="mt-2 text-stone-600">
          Demo access: this is not real authentication. The passcode is{" "}
          <code className="rounded bg-mint-50 px-1.5 py-0.5 font-semibold text-ink-900">{DEMO_PASSCODE}</code>{" "}
          and is already filled in.
        </p>
        <p className="mt-2 text-sm text-stone-600">
          Changes you make are visible to everyone viewing the demo until the data is reset.
        </p>
        <Suspense fallback={<DemoAccessForm next="/dashboard" />}>
          <LoginFormWithReturn searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function LoginFormWithReturn({ searchParams }: { searchParams: PageProps<"/dashboard/login">["searchParams"] }) {
  const { next } = await searchParams;
  return <DemoAccessForm next={safeDashboardPath(next)} />;
}
