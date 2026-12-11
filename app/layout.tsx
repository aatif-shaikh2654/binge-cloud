import BravePrompt from "@/shared/components/feedback/BravePrompt";
import DisableInspect from "@/shared/components/feedback/DisableInspect";
import Footer from "@/shared/components/layout/Footer";
import TopNav from "@/shared/components/layout/TopNav";
import GlobalCommandPalette from "@/features/search/components/GlobalCommandPalette";
import MoodPickerModal from "@/features/search/components/MoodPickerModal";
import { AuthProvider } from "@/shared/providers/AuthProvider";
import QueryProvider from "@/shared/providers/QueryProvider";
import { Toaster } from "@/shared/components/ui/sonner";
import { cn } from "@/shared/lib/utils";
import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import NextTopLoader from "nextjs-toploader";
import "./globals.css";
import { themeInitScript } from "@/shared/lib/theme";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  weight: ["200", "300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: {
    default: "Binge Cloud — Your Ultimate Cinematic Streaming Hub",
    template: "%s | Binge Cloud",
  },
  description:
    "Experience ultra-fast streaming and a curated library of trending movies and TV shows. Binge Cloud combines speed, reliability, and a premium cinematic interface for the modern viewer.",
  keywords: [
    "Binge Cloud",
    "Streaming",
    "Movies",
    "TV Shows",
    "Online Movies",
    "Cinematic Experience",
    "Ultra-fast Streaming",
  ],
  authors: [{ name: "Binge Cloud Team" }],
  icons: {
    icon: [
      { url: "/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    shortcut: "/favicon/favicon.ico",
    apple: "/favicon/apple-touch-icon.png",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", manrope.variable)}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={cn(
          "min-h-full bg-background text-foreground flex flex-col overflow-x-hidden",
          manrope.className,
        )}
      >
        <Analytics />
        <DisableInspect />
        <BravePrompt />
        <NextTopLoader
          color="#2563eb"
          initialPosition={0.08}
          crawlSpeed={200}
          height={3}
          crawl={true}
          showSpinner={false}
          easing="ease"
          speed={200}
          shadow={false}
        />
        <Toaster />
        <QueryProvider>
          <AuthProvider>
            <GlobalCommandPalette />
            <MoodPickerModal />
            <TopNav />
            <div className="flex-1 flex flex-col min-w-0">
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
