/** First focusable element on every page; lets keyboard users jump past the header. */
export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-forest-600 focus:px-4 focus:py-3 focus:font-semibold focus:text-white"
    >
      Skip to content
    </a>
  );
}
