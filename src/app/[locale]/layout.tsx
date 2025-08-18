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

  return (
    <html lang={locale}>
      <head>
        <link rel="preconnect" href="https://storage.yandexcloud.net" crossOrigin="" />
        <link rel="dns-prefetch" href="//storage.yandexcloud.net" />
        <link rel="dns-prefetch" href="https://mc.yandex.ru" />
        <link rel="canonical" href={`https://clean.kg/${locale}/`} />
        <link rel="alternate" hrefLang="ky" href="https://clean.kg/ky/" />
        <link rel="alternate" hrefLang="ru" href="https://clean.kg/ru/" />
        <link rel="alternate" hrefLang="en" href="https://clean.kg/en/" />

        <Script id="yandex-metrika" strategy="lazyOnload">
          {`(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
            m[i].l=1*new Date();for (var j = 0; j < document.scripts.length; j++) {
            if (document.scripts[j].src === r) { return; }}
            k=e.createElement(t),a=e.getElementsByTagName(t)[0],
            k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})
            (window, document, "script", "https://mc.yandex.ru/metrika/tag.js", "ym");
            ym(103281843, "init", {webvisor:true, clickmap:true, trackLinks:true, accurateTrackBounce:true});`}
        </Script>

        <Script id="gtm-head" strategy="lazyOnload">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-PK6PPX7H');`}
        </Script>

        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-CTH98Y8GF2"
          strategy="lazyOnload"
        />
        <Script id="google-analytics" strategy="lazyOnload">
          {`window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date()); gtag('config', 'G-CTH98Y8GF2');`}
        </Script>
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
          {/* ⬇️ Провайдер локализации ДОЛЖЕН быть самым верхним */}
          <NextIntlClientProvider locale={locale} messages={messages}>
            {/* JSON-LD — ок */}
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "WebSite",
                  url: "https://clean.kg",
                  name: "Clean.kg",
                  inLanguage: locale,
                  potentialAction: {
                    "@type": "SearchAction",
                    target: `https://clean.kg/${locale}/all-cleaning-services?search={query}`,
                    "query-input": "required name=query",
                  },
                }),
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