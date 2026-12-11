import type { Metadata } from "next";
import { WorkshopSessionProvider } from "@/components/workshop-session";
import "@fontsource-variable/space-grotesk";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/400-italic.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/dm-sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mirza — Workbench & notes",
  description: "Apps for friends, weekend rail toys, photographs from the road, and notes in progress.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-mode="editorial" data-scroll-behavior="smooth">
      <body>
        <WorkshopSessionProvider>{children}</WorkshopSessionProvider>
      </body>
    </html>
  );
}
