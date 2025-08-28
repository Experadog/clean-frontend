import Action from "@/components/Action/Action";
import AllServices from "@/components/AllServices/AllServices";
import ServerCategories from "@/components/CategoryServices/ServerCategories";
import Footer from "@/components/Footer/Footer";
import HowItIsWork from "@/components/HowItsWork/HowItIsWork";
import MainSearch from "@/components/MainSearch/MainSearch";
import Progress from "@/components/Progress/Progress";
import QuestionsAnswers from "@/components/QuestionAnwswers/QuestionsAnswers";
import TopCompaniesServer from "@/components/TopCompanies/TopCompaniesServer";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AllServiceType } from "../types";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://clean.kg").replace(/\/+$/, "");
  const TITLE = "Онлайн-бронирование клининга в Кыргызстане 🧹 | Clean.kg – Быстро, надежно 💙";
  const DESCRIPTION =
    "Clean.kg – агрегатор клининговых услуг в Кыргызстане. Бронируйте уборку квартир, офисов, химчистку онлайн с гарантией качества!";

  return {
    metadataBase: new URL(SITE_URL),
    title: TITLE,
    description: DESCRIPTION,

    alternates: {
      canonical: SITE_URL,
      languages: {
        ru: `${SITE_URL}/ru`,
        ky: `${SITE_URL}/ky`,
        en: `${SITE_URL}/en`,
        "x-default": `${SITE_URL}/ky`,
      },
    },

    icons: {
      icon: [
        { url: "/favicon.ico" },
        { url: "/icon-32x32.png", sizes: "32x32", type: "image/png" },
        { url: "/icon-16x16.png", sizes: "16x16", type: "image/png" },
      ],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
      shortcut: ["/favicon.ico"],
    },
    manifest: "/site.webmanifest",

    openGraph: {
      type: "website",
      url: SITE_URL,
      title: TITLE,
      description: DESCRIPTION,
      siteName: "Clean.kg",
      images: [
        {
          url: `${SITE_URL}/og-default.png`,
          width: 1200,
          height: 630,
          alt: "Clean.kg – агрегатор клининговых услуг",
        },
      ],
      locale: "ru_RU",
    },

    twitter: {
      card: "summary_large_image",
      title: TITLE,
      description: DESCRIPTION,
      images: [`${SITE_URL}/og-default.png`],
    },

    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
  };
}


async function getAllServices(): Promise<AllServiceType[]> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/directories/services-all/`, {
    next: { revalidate: 300 },
    headers: { accept: "application/json" },
  });
  if (!res.ok) return [];
  const json = await res.json();
  return Array.isArray(json?.results) ? json.results : [];
}

export default async function Page() {
  const allServices = await getAllServices();

  return (
    <>
      <div className="container">
        <MainSearch allServices={allServices} />
      </div>
      <Suspense fallback={null}>
        <ServerCategories />
      </Suspense>

      <Suspense fallback={null}>
        <TopCompaniesServer />
      </Suspense>

      <HowItIsWork />
      <Progress />

      <Suspense fallback={null}>
        <AllServices />
      </Suspense>

      <QuestionsAnswers />
      <Action />
      <Footer />
    </>
  );
}
