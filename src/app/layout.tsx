import type { Metadata } from "next";
import { ThemeProvider } from "@/components/shared/ThemeProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    template: "%s | Creative Designer Portfolio",
    default: "Creative Designer Portfolio | Professional Case Studies",
  },
  description: "Enterprise-grade portfolio showcasing professional branding, logo, packaging, UI/UX design, and design process case studies.",
  metadataBase: new URL("https://mcoplwoakqdcezccqubr.supabase.co"),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans bg-background text-foreground transition-colors duration-200">
        <ThemeProvider defaultTheme="system" storageKey="portfolio-theme">
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
