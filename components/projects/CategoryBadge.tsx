import { CATEGORY_LABEL } from "@/lib/constants";
import type { ProjectCategory } from "@/lib/types";
import { CATEGORY_STYLE } from "./category";

/** Project category: icon + text on a light tint, dark text for contrast. */
export function CategoryBadge({ category }: { category: ProjectCategory }) {
  const { icon: Icon, tint, color } = CATEGORY_STYLE[category];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-semibold whitespace-nowrap text-ink-900 ${tint}`}>
      <Icon aria-hidden="true" className={`size-4 ${color}`} />
      {CATEGORY_LABEL[category]}
    </span>
  );
}
