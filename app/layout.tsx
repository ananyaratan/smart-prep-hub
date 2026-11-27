import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Smart Internship & Placement Prep Hub",
  description:
    "JD-to-Resume Gap Analyzer, Tailored Interview Questions, Weekly Prep Checklist, Adaptive Mock Coach, and 3D Project Showcase.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased selection:bg-lime-300/30 selection:text-lime-100">
        {children}
      </body>
    </html>
  );
}
