import { Raleway } from "next/font/google";
import Header from "@/components/Header/Header";
import ReactQueryProvider from "../ReactQueryProvider";
import ReservationProvide from "@/Context/ReservationContext";
import { Suspense } from "react";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { routing, Locale } from "@/i18n/routing";

const raleway = Raleway({
  variable: "--font-raleway",
  subsets: ["latin", "cyrillic"],
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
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
      <body className={`${raleway.variable} antialiased bg-white min-w-80 numeric`}>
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
