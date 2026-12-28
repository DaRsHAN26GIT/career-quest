import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Career Quest — Build your next level",
  description: "A role-agnostic learning quest tracker for skills, projects and career growth."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
