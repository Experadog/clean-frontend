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
