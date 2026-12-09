import QRCode from "qrcode";
import { siteUrl } from "@/lib/env";

type TreeQRCodeProps = {
  code: string;
};

/** Public URL a tag's QR code points to. */
export function treeProfileUrl(code: string): string {
  return `${siteUrl()}/trees/${code}`;
}

/**
 * Server-rendered QR code (SVG) for a tree tag. Generated locally by the `qrcode` package from our
 * own URL, so injecting the SVG markup is safe. Error correction "M" survives light scuffs on a printed tag.
 */
export async function TreeQRCode({ code }: TreeQRCodeProps) {
  const url = treeProfileUrl(code);
  const svg = await QRCode.toString(url, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 1,
    color: { dark: "#123f2c", light: "#ffffff" },
  });

  return (
    <figure className="flex flex-col items-center gap-3">
      <div
        role="img"
        aria-label={`QR code linking to the profile of tree ${code}`}
        className="w-48 rounded-xl border border-stone-200 bg-white p-2 [&>svg]:h-auto [&>svg]:w-full"
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <figcaption className="text-center">
        <span className="block font-display text-lg font-bold tracking-wide text-forest-800">{code}</span>
        <span className="block text-xs break-all text-stone-600">{url}</span>
      </figcaption>
    </figure>
  );
}
