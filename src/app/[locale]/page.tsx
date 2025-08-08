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
import { api } from "../axios";
import { CategoryItemType } from "../types";

export default async function Page() {
  const categoriesData = await api.get<{ results: CategoryItemType[] }>(
    "/directories/categories/"
  );
  const categories = await cacheIcons(categoriesData.data.results);

  const companiesData = await api.get("/pages/main/");
  const topCompanies = companiesData.data.results;
  const servicesRes = await api.get("/directories/services-all/");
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
