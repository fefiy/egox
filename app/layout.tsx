import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import { Suspense } from "react";
import { AssistantWidget } from "@/components/assistant/AssistantWidget";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { SkipLink } from "@/components/layout/SkipLink";
import { QUESTION_MAX_LENGTH, STARTER_QUESTIONS } from "@/lib/assistant";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "E-GOX · Ethiopia Green Opportunity Exchange",
    template: "%s · E-GOX",
  },
  description:
    "Demo prototype: discover environmental initiatives in Ethiopia, explore projects and follow tagged trees. All records are fictional.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SkipLink />
        <Suspense fallback={<header className="sticky top-0 z-40 h-16 border-b border-stone-200/80 bg-cream-50/85" />}>
          <Header />
        </Suspense>
        <main id="main" tabIndex={-1} className="flex flex-1 flex-col pb-20 focus:outline-none sm:pb-24">
          {children}
        </main>
        <Footer />
        <AssistantWidget starters={STARTER_QUESTIONS} maxLength={QUESTION_MAX_LENGTH} />
      </body>
    </html>
  );
}
