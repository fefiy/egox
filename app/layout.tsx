import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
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

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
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
    <html lang="en" className={`${inter.variable} ${jakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SkipLink />
        <Header />
        <main id="main" tabIndex={-1} className="flex flex-1 flex-col focus:outline-none">
          {children}
        </main>
        <Footer />
        <AssistantWidget starters={STARTER_QUESTIONS} maxLength={QUESTION_MAX_LENGTH} />
      </body>
    </html>
  );
}
