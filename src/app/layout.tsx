import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Header from "@/components/Header/Header";
import { Suspense } from "react";
import ReactQueryProvider from "./ReactQueryProvider";
import Footer from "@/components/Footer/Footer";
import ReservationProvide from "@/Context/ReservationContext";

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
      <body className={`${geistSans.variable} antialiased  bg-white`}>
        <Suspense>
          <ReactQueryProvider>
            <ReservationProvide>
              <Header />
              <main>{children}</main>
              <Footer />
            </ReservationProvide>
          </ReactQueryProvider>
        </Suspense>
      </body>
    </html>
  );
}
