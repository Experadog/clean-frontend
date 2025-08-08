/* eslint-disable @next/next/no-img-element */
import ReservationProvide from "@/Context/ReservationContext";
import Header from "@/components/Header/Header";
import { Locale, routing } from "@/i18n/routing";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import localFont from "next/font/local";
import Script from "next/script";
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
    icon: "/favicon.ico",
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
        <link rel="canonical" href={`https://clean.kg/${locale}/`} />
        <link rel="alternate" hrefLang="ky" href="https://clean.kg/ky/" />
        <link rel="alternate" hrefLang="ru" href="https://clean.kg/ru/" />
        <link rel="alternate" hrefLang="en" href="https://clean.kg/en/" />
        <link rel="icon" href="/favicon.ico" type="image/x-icon" />

        {/* Yandex Metrika */}
        <Script id="yandex-metrika" strategy="afterInteractive">
          {`
            (function(m,e,t,r,i,k,a){
              m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
              m[i].l=1*new Date();
              for (var j = 0; j < document.scripts.length; j++) {
                if (document.scripts[j].src === r) { return; }
              }
              k=e.createElement(t),a=e.getElementsByTagName(t)[0],
              k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
            })(window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");

            ym(103281843, "init", {
              webvisor: true,
              clickmap:true,
              trackLinks:true,
              accurateTrackBounce:true
            });
          `}
        </Script>
        <noscript>
          <div>
            <img
              src="https://mc.yandex.ru/watch/103281843"
              style={{ position: "absolute", left: "-9999px" }}
              alt=""
            />
          </div>
        </noscript>

        {/* Google Analytics */}
        <Script id="gtm-head" strategy="afterInteractive">
          {`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-PK6PPX7H');
          `}
        </Script>

        <Script
          src="https://www.googletagmanager.com/gtag/js?id=AW-17436655965"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'AW-17436655965');
          `}
        </Script>

      </head>
      <body className={`${lato.variable} antialiased bg-white min-w-80`}>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-PK6PPX7H"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          ></iframe>
        </noscript>
        {/* Остальное приложение */}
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

