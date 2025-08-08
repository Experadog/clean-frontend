import { preloadAllLocales } from "@/i18n/i18nCache";
import type { Metadata } from "next";
import "./globals.css";


if (typeof window === "undefined") {
  preloadAllLocales(); // Прелоад локалей на старте сервера
}

export const metadata: Metadata = {
  title: "Clean",
  description: "тейлоо кызматы",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
