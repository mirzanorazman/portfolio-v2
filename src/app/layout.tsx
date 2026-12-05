import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Personal Workshop",
  description: "A personal workshop for ideas and projects.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
