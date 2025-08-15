import Action from "@/components/Action/Action";
import AllServices from "@/components/AllServices/AllServices";
import CategoryServices from "@/components/CategoryServices/CategoryServices";
import Footer from "@/components/Footer/Footer";
import HowItIsWork from "@/components/HowItsWork/HowItIsWork";
import MainSearch from "@/components/MainSearch/MainSearch";
import Progress from "@/components/Progress/Progress";
import QuestionsAnswers from "@/components/QuestionAnwswers/QuestionsAnswers";
import TopCompanies from "@/components/TopCompanies/TopCompanies";
import { cacheIcons } from "@/utls/cacheIcons";
import { Metadata } from "next";
// import { cookies } from "next/headers";
import { api } from "../axios";

export async function generateMetadata(): Promise<Metadata> {
  // const cookieStore = await cookies();

  // let cityName = "Бишкек";
  // const cityCookie = cookieStore.get("selected_city")?.value;

  // if (cityCookie) {
  //   try {
  //     const parsed = JSON.parse(cityCookie);
  //     if (parsed?.name) {
  //       cityName = parsed.name;
  //     }
  //   } catch { }
  // }

  return {
    title: "Онлайн-бронирование клининга в Кыргызстане 🧹| Clean.kg – Быстро, надежно💙",
    description: "Clean.kg – агрегатор клининговых услуг в Кыргызстане. Бронируйте уборку квартир, офисов, химчистку онлайн с гарантией качества!",
    icons: {
      icon: "/favicon.ico",
    },
  };
}

export default async function Page() {

  const [categoriesData, companiesData, servicesRes] = await Promise.all([
    api.get("/directories/categories/"),
    api.get("/pages/main/"),
    api.get("/directories/services-all/"),
  ]);

  const categories = await cacheIcons(categoriesData.data.results);
  const topCompanies = companiesData.data.results;
  const allServices = servicesRes.data.results;

  return (
    <>
      <div className="container">
        <MainSearch allServices={allServices} />
      </div>
      <CategoryServices categories={categories} />
      <TopCompanies topCompanies={topCompanies} />
      <HowItIsWork />
      <Progress />
      <AllServices />
      <QuestionsAnswers />
      <Action />
      <Footer />
      {/* <FeedbackAll /> */}
    </>
  );
}
