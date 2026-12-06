import type { Metadata } from "next";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/newsreader/standard-italic.css";
import "@fontsource-variable/dm-sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "The workshop — A few things, in the making",
  description: "A personal space for projects, small observations, and unfinished thoughts. Made with curiosity, kept with care.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-mode="editorial">
      <body>{children}</body>
    </html>
  );
}
