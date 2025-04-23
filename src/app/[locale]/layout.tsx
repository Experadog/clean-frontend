import localFont from "next/font/local";
import Header from "@/components/Header/Header";
import ReactQueryProvider from "../ReactQueryProvider";
import ReservationProvide from "@/Context/ReservationContext";
import { Suspense } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { routing, Locale } from "@/i18n/routing";

const gilroy = localFont({
  src: [
    {
      path: "../fonts/Gilroy/Gilroy-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/Gilroy/Gilroy-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../fonts/Gilroy/Gilroy-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-gilroy",
  display: "swap",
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
  const { locale } = await params;

  if (!routing.locales.includes(locale as Locale)) {
    console.error("locale not found");
  }

  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body
        className={`${gilroy.variable} antialiased bg-white min-w-80`}
      >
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
