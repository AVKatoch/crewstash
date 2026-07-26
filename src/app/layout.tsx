import type { Metadata } from "next";
import { Inter, Urbanist } from "next/font/google";
import { PostHogProvider } from "~/components/analytics/posthog-provider";
import { ThemeProvider } from "./theme-provider";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });
const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-heading",
});

const TITLE = "Crewstash — Cash runway, tracked live";
const DESCRIPTION = "Know your startup's cash runway before it runs out.";

export const metadata: Metadata = {
  metadataBase: new URL("https://trycrewstash.com"),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://trycrewstash.com",
    siteName: "Crewstash",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} ${urbanist.variable}`}>
        <PostHogProvider />
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
