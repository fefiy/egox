"use client"; // Error boundaries must be Client Components

import { RotateCw, TriangleAlert } from "lucide-react";
import { useEffect } from "react";
import {
  ButtonLink,
  buttonBase,
  buttonStyles,
} from "@/components/ui/ButtonLink";
import { StatePanel } from "@/components/ui/StatePanel";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatePanel
      role="alert"
      icon={<TriangleAlert aria-hidden="true" className="size-7" />}
      title="Something went wrong"
      description="We couldn't load this page. This is usually temporary: check your connection and try again."
      actions={
        <>
          <button
            type="button"
            onClick={() => retry()}
            className={`${buttonBase} ${buttonStyles.primary}`}
          >
            <RotateCw aria-hidden="true" className="size-4" /> Try again
          </button>
          <ButtonLink href="/" variant="secondary">
            Go to the home page
          </ButtonLink>
        </>
      }
    />
  );
}
