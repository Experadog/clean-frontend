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
  return {
    title: "Онлайн-бронирование клининга в Кыргызстане 🧹| Clean.kg – Быстро, надежно💙",
    description:
      "Clean.kg – агрегатор клининговых услуг в Кыргызстане. Бронируйте уборку квартир, офисов, химчистку онлайн с гарантией качества!",
    icons: { icon: "/favicon.ico" },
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
