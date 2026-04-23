import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { inter, jetBrainsMono } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "CRISPR Design Studio",
    template: "%s | CRISPR Design Studio",
  },
  description:
    "A dark, production-grade genome engineering workspace for CRISPR guide analysis, education, saving, compare mode, and export.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetBrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
