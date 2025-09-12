/* eslint-disable @next/next/no-img-element */
import ReservationProvide from "@/Context/ReservationContext";
import Header from "@/components/Header/Header";
import { getMessagesCached } from "@/i18n/i18nCache";
import { Locale, routing } from "@/i18n/routing";
import { NextIntlClientProvider } from "next-intl";
import localFont from "next/font/local";
import Script from "next/script";
import { ReactNode, Suspense } from "react";
import Providers from "../ReactQueryProvider";

const lato = localFont({
  src: [
    { path: "../fonts/Lato/Lato-Regular.woff2", weight: "400", style: "normal" },
    { path: "../fonts/Lato/Lato-Medium.woff2", weight: "500", style: "normal" },
    { path: "../fonts/Lato/Lato-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "../fonts/Lato/Lato-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-lato",
  display: "swap",
});

type Props = {
  children: ReactNode;
  params: { locale: Locale };
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!routing.locales.includes(locale)) {
    console.error("locale not found");
  }

  const messages = await getMessagesCached(locale);

  const localeMap: Record<Locale, string> = {
    ru: "ru-RU",
    ky: "ky-KG",
    en: "en-US",
  };
  const langTag = localeMap[locale];

  return (
    <html lang={locale}>
      <head>
        {/* сеть: оставляем ваши, добавляем префеты для GA/GTM */}
        <link rel="preconnect" href="https://storage.yandexcloud.net" crossOrigin="" />
        <link rel="dns-prefetch" href="//storage.yandexcloud.net" />

        {/* NEW: префеты для Google */}
        <link rel="preconnect" href="https://www.googletagmanager.com" crossOrigin="" />
        <link rel="preconnect" href="https://www.google-analytics.com" crossOrigin="" />
        <link rel="dns-prefetch" href="//www.googletagmanager.com" />
        <link rel="dns-prefetch" href="//www.google-analytics.com" />

        {/* Яндекс.Метрика — ГИБРИД: лёгкий stub ранний, загрузка тега поздняя */}
        <Script id="ym-stub" strategy="afterInteractive">
          {`(function(m,i){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)}})(window,'ym');
      ym(103281843,'init',{webvisor:true,clickmap:true,trackLinks:true,accurateTrackBounce:true});`}
        </Script>
        <Script id="ym-loader" src="https://mc.yandex.ru/metrika/tag.js" strategy="lazyOnload" />

        {/* GTM — ГИБРИД: минимальный dataLayer сразу, контейнер грузим поздно */}
        <Script id="gtm-datalayer" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});`}
        </Script>
        <Script id="gtm" strategy="lazyOnload">
          {`(function(w,d,s,l,i){var f=d.getElementsByTagName(s)[0],j=d.createElement(s);
      j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+'&l='+l;
      f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-PK6PPX7H');`}
        </Script>

        {/* REMOVE: прямой GA4 (gtag) — во избежание дублей всё делаем через GTM */}
        {/* <Script src="https://www.googletagmanager.com/gtag/js?id=G-CTH98Y8GF2" strategy="afterInteractive" /> */}
        {/* <Script id="google-analytics" strategy="afterInteractive">...</Script> */}
      </head>
      <body className={`${lato.variable} antialiased bg-white min-w-80`}>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-PK6PPX7H"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>

        <Suspense>
          <NextIntlClientProvider locale={locale} messages={messages}>
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "WebSite",
                  url: "https://clean.kg/",
                  name: "Clean.kg",
                  inLanguage: langTag,
                  potentialAction: {
                    "@type": "SearchAction",
                    "target": {
                      "@type": "EntryPoint",
                      "urlTemplate": `https://clean.kg/${locale}/all-cleaning-services?search={search_term_string}`
                    },
                    "query-input": "required name=search_term_string"
                  }
                })
              }}
            />
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "Organization",
                  url: "https://clean.kg",
                  name: "Clean.kg",
                  logo: "https://clean.kg/apple-touch-icon.png",
                }),
              }}
            />

            {/* Остальные провайдеры уже ПОД контекстом локали */}
            <Providers>
              <ReservationProvide>
                <Header />
                <main>{children}</main>
              </ReservationProvide>
            </Providers>
          </NextIntlClientProvider>
        </Suspense>
      </body>
    </html>
  );
}