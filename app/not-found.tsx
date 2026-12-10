import { Sprout } from "lucide-react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { StatePanel } from "@/components/ui/StatePanel";

export default function NotFound() {
  return (
    <StatePanel
      icon={<Sprout aria-hidden="true" className="size-7" />}
      title="This page hasn't grown yet"
      description="The page you're looking for doesn't exist, or it may have moved."
      actions={
        <>
          <ButtonLink href="/">Go to the home page</ButtonLink>
          <ButtonLink href="/projects" variant="secondary">
            Browse projects
          </ButtonLink>
          <ButtonLink href="/trees#find-tree" variant="secondary">
            Find a tree by its code
          </ButtonLink>
        </>
      }
    />
  );
}
