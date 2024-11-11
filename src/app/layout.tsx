import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Header from "@/components/Header/Header";

const geistSans = localFont({
  src: "./fonts/Gilroy-Black.ttf",
  variable: "--font-gilroy-sans",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Clean",
  description: "тейлоо кызматы",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} antialiased bg-white`}>
        <Header />
        {children}
        {/* <BottomNav /> */}
      </body>
    </html>
  );
}
