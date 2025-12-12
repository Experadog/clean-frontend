// src/app/[locale]/layout.tsx
import ReservationProvide from "@/Context/ReservationContext";
import Header from "@/components/Header/Header";
import { Locale, routing } from "@/i18n/routing";
import { NextIntlClientProvider } from "next-intl";
import { ReactNode, Suspense } from "react";
import Providers from "../ReactQueryProvider";
import { fetchTranslations, transformMessages } from "@/i18n/request";

type Props = {
  children: ReactNode;
  params: { locale: Locale };
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  // const messages = await getMessagesCached(locale);
  const raw = await fetchTranslations();
  const baseMessages = transformMessages(raw, routing.defaultLocale); // fallback
  const userMessages = transformMessages(raw, locale); // локаль пользователя
  const messages = { ...baseMessages, ...userMessages };
  const langTag = { ru: "ru-RU", ky: "ky-KG", en: "en-US" }[locale];

  return (
    <Suspense>
      <NextIntlClientProvider locale={locale} messages={messages}>
        {/* JSON-LD можно оставить внутри, поисковики читают и из body */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              url: "https://clean.kg",
              name: "Clean.kg",
              inLanguage: langTag,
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

        <Providers>
          <ReservationProvide>
            <Header />
            <main>{children}</main>
          </ReservationProvide>
        </Providers>
      </NextIntlClientProvider>
    </Suspense>
  );
}