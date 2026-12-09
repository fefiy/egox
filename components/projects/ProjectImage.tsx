import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";
import Image from "next/image";
import type { ProjectCategory } from "@/lib/types";
import { ProjectCover } from "./ProjectCover";

/** Where category photos live: public/images/projects/<category>.jpg (AI-generated, illustrative). */
const PHOTO_DIR = path.join(process.cwd(), "public", "images", "projects");

function photoFor(category: ProjectCategory): string | null {
  return existsSync(path.join(PHOTO_DIR, `${category}.jpg`)) ? `/images/projects/${category}.jpg` : null;
}

/** Projects of one category share a photo; shift the crop by slug so neighbouring cards differ a little. */
const FOCUS = ["object-left", "object-center", "object-right"];
function focusFor(slug: string) {
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return FOCUS[h % FOCUS.length];
}

/**
 * Decorative project image: the category photo when one is in public/, otherwise the drawn landscape.
 * Sized by `className` (give it a height or aspect ratio); always aria-hidden, as the text says it all.
 */
export function ProjectImage({
  slug,
  category,
  className = "",
  sizes = "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw",
  priority = false,
  wide = false,
}: {
  slug: string;
  category: ProjectCategory;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Passed to the drawn fallback for ~4:1 banners. */
  wide?: boolean;
}) {
  const photo = photoFor(category);
  if (!photo) return <ProjectCover slug={slug} category={category} className={className} wide={wide} />;
  return (
    <div aria-hidden="true" className={`relative overflow-hidden bg-mint-100 ${className}`}>
      <Image src={photo} alt="" fill sizes={sizes} priority={priority} className={`object-cover ${focusFor(slug)}`} />
    </div>
  );
}
