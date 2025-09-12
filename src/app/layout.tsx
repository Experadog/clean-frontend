// src/app/layout.tsx
import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://clean.kg"),
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "any" }],
    apple: [{ url: "/apple-touch-icon.png" }],
  },
  manifest: "/site.webmanifest",
};

const lato = localFont({
  src: [
    { path: "./fonts/Lato/Lato-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Lato/Lato-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Lato/Lato-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "./fonts/Lato/Lato-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-lato",
  display: "swap",
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        {/* preconnect/dns-prefetch */}
        <link rel="preconnect" href="https://storage.yandexcloud.net" crossOrigin="" />
        <link rel="dns-prefetch" href="//storage.yandexcloud.net" />
        <link rel="preconnect" href="https://www.googletagmanager.com" crossOrigin="" />
        <link rel="preconnect" href="https://www.google-analytics.com" crossOrigin="" />
        <link rel="dns-prefetch" href="//www.googletagmanager.com" />
        <link rel="dns-prefetch" href="//www.google-analytics.com" />

        {/* Метрика / GTM */}
        <Script id="ym-stub" strategy="afterInteractive">
          {`(function(m,i){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)}})(window,'ym');
ym(103281843,'init',{webvisor:true,clickmap:true,trackLinks:true,accurateTrackBounce:true});`}
        </Script>
        <Script id="ym-loader" src="https://mc.yandex.ru/metrika/tag.js" strategy="lazyOnload" />
        <Script id="gtm-datalayer" strategy="afterInteractive">
          {`window.dataLayer = window.dataLayer || [];
window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});`}
        </Script>
        <Script id="gtm" strategy="lazyOnload">
          {`(function(w,d,s,l,i){var f=d.getElementsByTagName(s)[0],j=d.createElement(s);
j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+'&l='+l;
f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-PK6PPX7H');`}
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
        {children}
      </body>
    </html>
  );
}