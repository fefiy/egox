import { ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AssistantChat } from "@/components/assistant/AssistantChat";
import { listKnowledge, QUESTION_MAX_LENGTH, STARTER_QUESTIONS } from "@/lib/assistant";

export const metadata: Metadata = {
  title: "Climate assistant",
  description: "Climate questions answered from E-GOX's own documents, with the source shown.",
};

export default function AssistantPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-extrabold sm:text-4xl">Climate assistant</h1>
        <p className="mt-3 text-lg text-stone-600">
          Ask a question and get the matching passage from E-GOX&apos;s own documents, with its source.
        </p>
        <p className="mt-3 flex items-start gap-2 text-sm text-stone-600">
          <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-forest-600" />
          It doesn&apos;t generate text, so it can&apos;t make things up. If the documents don&apos;t cover your
          question, it says so.
        </p>
      </header>
      <Suspense fallback={<AssistantSkeleton />}>
        <AssistantContent />
      </Suspense>
    </div>
  );
}

async function AssistantContent() {
  const docs = await listKnowledge();
  return <AssistantChat docs={docs} starters={STARTER_QUESTIONS} maxLength={QUESTION_MAX_LENGTH} />;
}

function AssistantSkeleton() {
  return (
    <div aria-busy="true" className="mt-8">
      <p role="status" className="sr-only">
        Loading the assistant…
      </p>
      <div aria-hidden="true" className="grid animate-pulse gap-6 lg:grid-cols-[1fr_20rem]">
        <div className="h-96 rounded-2xl bg-mint-50" />
        <div className="h-72 rounded-2xl bg-mint-50" />
      </div>
    </div>
  );
}
