import ReservationProvide from "@/Context/ReservationContext";
import Header from "@/components/Header/Header";
import { Locale, routing } from "@/i18n/routing";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import localFont from "next/font/local";
import { ReactNode, Suspense } from "react";
import Providers from "../ReactQueryProvider";

// const gilroy = localFont({
//   src: [
//     {
//       path: "../fonts/Gilroy/Gilroy-Regular.woff2",
//       weight: "400",
//       style: "normal",
//     },
//     {
//       path: "../fonts/Gilroy/Gilroy-Medium.woff2",
//       weight: "500",
//       style: "normal",
//     },
//     {
//       path: "../fonts/Gilroy/Gilroy-Bold.woff2",
//       weight: "700",
//       style: "normal",
//     },
//   ],
//   variable: "--font-gilroy",
//   display: "swap",
// });

const lato = localFont({
  src: [
    {
      path: "../fonts/Lato/Lato-Thin.woff2",
      weight: "100",
      style: "normal",
    },
    {
      path: "../fonts/Lato/Lato-ExtraLight.woff2",
      weight: "200",
      style: "normal",
    },
    {
      path: "../fonts/Lato/Lato-Light.woff2",
      weight: "300",
      style: "normal",
    },
    {
      path: "../fonts/Lato/Lato-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/Lato/Lato-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../fonts/Lato/Lato-SemiBold.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../fonts/Lato/Lato-Bold.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "../fonts/Lato/Lato-ExtraBold.woff2",
      weight: "800",
      style: "normal",
    },
    {
      path: "../fonts/Lato/Lato-Black.woff2",
      weight: "900",
      style: "normal",
    },
  ],
  variable: "--font-lato",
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
}: {
  children: ReactNode;
  params: { locale: Locale };
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale)) {
    console.error("locale not found");
  }

  const messages = await getMessages({ locale });

  return (
    <html lang={locale}>
      <head>
        {/* hreflang для SEO */}
        <link rel="alternate" hrefLang="ky" href="https://front.clean.kg/ky" />
        <link rel="alternate" hrefLang="ru" href="https://front.clean.kg/ru" />
        <link rel="alternate" hrefLang="en" href="https://front.clean.kg/en" />
      </head>
      <body className={`${lato.variable} antialiased bg-white min-w-80`}>
        <Suspense>
          <Providers>
            <ReservationProvide>
              <NextIntlClientProvider messages={messages}>
                <Header />
                <main>{children}</main>
              </NextIntlClientProvider>
            </ReservationProvide>
          </Providers>
        </Suspense>
      </body>
    </html>
  );
}

