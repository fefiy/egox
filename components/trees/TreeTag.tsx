import { Logo } from "@/components/layout/Logo";
import { PrintTagButton } from "./PrintTagButton";
import { TreeQRCode } from "./TreeQRCode";

type TreeTagProps = {
  code: string;
  speciesCommon: string;
  speciesScientific: string | null;
};

/**
 * The physical tag for a tree: the same card is shown on screen and is the only thing printed
 * (see the print rules in globals.css, keyed on data-print-tag).
 */
export function TreeTag({ code, speciesCommon, speciesScientific }: TreeTagProps) {
  return (
    <section aria-labelledby="tag-heading" className="rounded-2xl border border-stone-200 p-5 print:border-0 print:p-0">
      <div data-print-tag className="flex flex-col items-center gap-3 text-center">
        <div className="flex w-full items-center justify-between gap-2">
          <h2 id="tag-heading" className="text-lg font-bold">
            Tree tag
          </h2>
          <span className="hidden print:block">
            <Logo />
          </span>
        </div>
        <p className="text-sm text-stone-600">
          <span className="font-semibold text-ink-900">{speciesCommon}</span>
          {speciesScientific && <span className="italic"> · {speciesScientific}</span>}
        </p>
        <TreeQRCode code={code} />
        <p className="text-sm text-stone-600">Scan with a phone camera to follow this tree.</p>
        <p className="hidden text-xs text-stone-600 print:block">E-GOX demo tag · illustrative record</p>
      </div>
      <div className="mt-4">
        <PrintTagButton />
      </div>
    </section>
  );
}
