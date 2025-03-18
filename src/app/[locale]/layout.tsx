import localFont from "next/font/local";
import Header from "@/components/Header/Header";
import ReactQueryProvider from "../ReactQueryProvider";
import ReservationProvide from "@/Context/ReservationContext";
import { Suspense } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { routing, Locale } from "@/i18n/routing";

const geistSans = localFont({
  src: "/fonts/Gilroy-Black.ttf",
  variable: "--font-gilroy-sans",
  weight: "100 900",
});

export const metadata = {
  title: "Clean",
  icons: {
    icon: "/title_logo.svg",
  },
};

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: { locale: string };
}>) {
  const { locale } = params;

  if (!routing.locales.includes(locale as Locale)) {
    console.error("locale not found");
  }

  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body className={`${geistSans.variable} antialiased bg-white`}>
        <Suspense>
          <ReactQueryProvider>
            <ReservationProvide>
              <NextIntlClientProvider messages={messages}>
                <Header />
                <main>{children}</main>
              </NextIntlClientProvider>
            </ReservationProvide>
          </ReactQueryProvider>
        </Suspense>
      </body>
    </html>
  );
}
